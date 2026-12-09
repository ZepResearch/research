"use client"

import { createContext, useCallback, useContext, useRef, useState } from "react"
import pb from "@/lib/pocketbase"

const DashboardContext = createContext(null)

export const useDashboardData = () => {
  const context = useContext(DashboardContext)
  if (!context) {
    throw new Error("useDashboardData must be used within a DashboardProvider")
  }
  return context
}

// Run a PocketBase list query, logging and falling back to an empty list on failure
// so one broken collection doesn't blank the whole dashboard.
const safeList = (label, promise) =>
  promise.catch((err) => {
    console.error(`Error fetching ${label}:`, err?.message, err)
    return { items: [] }
  })

export const DashboardProvider = ({ children }) => {
  const [conferences, setConferences] = useState([])
  const [registrations, setRegistrations] = useState([])
  const [publications, setPublications] = useState([])
  const [membership, setMembership] = useState(null)
  const [conferenceSubmissions, setConferenceSubmissions] = useState([])
  const [journalSubmissions, setJournalSubmissions] = useState([])
  const [loading, setLoading] = useState(true)
  const [dataLoaded, setDataLoaded] = useState(false)

  // The provider lives in the root layout, so it outlives page navigations and logins.
  // Track whose data is loaded and whether a fetch is already running.
  const loadedUserRef = useRef(null)
  const inFlightRef = useRef(null)

  const fetchDashboardData = useCallback(async (userId, { silent = false } = {}) => {
    if (!userId) {
      console.error("User ID is missing - user may not be authenticated")
      setLoading(false)
      return
    }
    if (inFlightRef.current?.userId === userId) return inFlightRef.current.promise

    if (!silent) setLoading(true)

    const token = {}
    const run = (async () => {
      // Yield once so inFlightRef is set before any cleanup in `finally` can run
      await null
      try {
        const byUser = pb.filter("user = {:userId}", { userId })

        const [confs, regs, pubs, memb, confSubs, journalSubs] = await Promise.all([
          // Conferences from the main (admin.zepresearch.com) PocketBase, soonest first
          pb
            .collection("Conference")
            .getFullList({ sort: "date" })
            .catch((err) => {
              console.error("Error fetching conferences:", err)
              return []
            }),
          safeList(
            "registrations",
            pb.collection("conf_registration").getList(1, 50, { filter: byUser, sort: "-created", expand: "conference" })
          ),
          safeList("publications", pb.collection("publications").getList(1, 50, { filter: byUser, sort: "-created" })),
          safeList("membership", pb.collection("membership").getList(1, 1, { filter: byUser, sort: "-created" })),
          safeList(
            "conference submissions",
            // No `sort: "-created"` here: this collection has no created/updated autodate fields
            pb.collection("conf_paper_submission_all").getList(1, 50, { filter: byUser, expand: "conference" })
          ),
          // Journal papers are submitted from /journals/[id] into `paper_form_submission`
          safeList(
            "journal submissions",
            pb.collection("paper_form_submission").getList(1, 50, { filter: byUser, sort: "-created" })
          ),
        ])

        // Ignore the result if the user changed while we were fetching
        if (pb.authStore.record?.id && pb.authStore.record.id !== userId) return

        setConferences(confs)
        setRegistrations(regs.items || [])
        setPublications(pubs.items || [])
        setMembership(memb.items?.[0] || null)
        setConferenceSubmissions(confSubs.items || [])
        setJournalSubmissions(journalSubs.items || [])
        loadedUserRef.current = userId
        setDataLoaded(true)
      } catch (err) {
        console.error("Error loading dashboard data:", err)
      } finally {
        if (inFlightRef.current?.token === token) inFlightRef.current = null
        setLoading(false)
      }
    })()

    inFlightRef.current = { userId, token, promise: run }
    return run
  }, [])

  // Called by every dashboard page on mount. First visit (or a different user) shows a
  // loading state; later visits show current data immediately and refresh it in the
  // background, so newly submitted papers/registrations appear without a reload.
  const initializeDashboardData = useCallback(
    (userId) => {
      if (!userId) return
      if (loadedUserRef.current === userId) {
        fetchDashboardData(userId, { silent: true })
        return
      }
      loadedUserRef.current = null
      setDataLoaded(false)
      setConferences([])
      setRegistrations([])
      setPublications([])
      setMembership(null)
      setConferenceSubmissions([])
      setJournalSubmissions([])
      fetchDashboardData(userId)
    },
    [fetchDashboardData]
  )

  // Manual refresh (Refresh button)
  const refreshData = useCallback((userId) => fetchDashboardData(userId), [fetchDashboardData])

  const value = {
    conferences,
    registrations,
    publications,
    membership,
    conferenceSubmissions,
    journalSubmissions,
    loading,
    dataLoaded,
    initializeDashboardData,
    refreshData,
  }

  return <DashboardContext.Provider value={value}>{children}</DashboardContext.Provider>
}
