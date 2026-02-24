// @vitest-environment jsdom
import React from "react"
import { render, screen, act, fireEvent, cleanup } from "@testing-library/react"
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest"



vi.mock("../lib/firebase", () => ({ db: {} }))

vi.mock("firebase/firestore", () => ({
  collection: vi.fn(),
  getDocs: vi.fn(),
  doc: vi.fn(),
  updateDoc: vi.fn(),
}))

vi.mock("react-router-dom", () => ({
  useNavigate: () => vi.fn(),
  useLocation: () => ({ pathname: "/admin" }),
}))


vi.mock("../features/AppHeader", () => ({
  AppHeader: () => <div data-testid="app-header" />,
}))



vi.mock("../contexts/AuthContext", async () => {
  const actual = await vi.importActual<typeof import("../contexts/AuthContext")>(
    "../contexts/AuthContext"
  )
  return {
    ...actual,
    useAuth: vi.fn(),
  }
})


import { useAuth } from "../contexts/AuthContext"
import { getDocs, updateDoc } from "firebase/firestore"
import { Admin } from "../pages/admin"


function mockSnapshot(users: { uid: string; email: string; username: string; role: string }[]) {
  return {
    docs: users.map((u) => ({
      id: u.uid,
      data: () => ({ email: u.email, username: u.username, role: u.role }),
    })),
  }
}



const ownerUser = { uid: "owner-1", email: "owner@test.com", username: "Owner", role: "owner" }
const adminUser = { uid: "admin-1", email: "admin@test.com", username: "AdminUser", role: "admin" }
const regularUser = { uid: "user-1", email: "user@test.com", username: "RegularUser", role: "user" }
const regularUser2 = { uid: "user-2", email: "anna@test.com", username: "Anna", role: "user" }

// TESTS 

describe("Admin page", () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  afterEach(() => {
    cleanup()
  })

  it("shows access denied when the current user is not an owner", async () => {
    ;(useAuth as any).mockReturnValue({
      user: { uid: "user-1" },
      isOwner: false,
    })

    // getDocs should still resolve (the component calls it in useEffect)
    ;(getDocs as any).mockResolvedValue(mockSnapshot([]))

    await act(async () => {
      render(<Admin />)
    })

    expect(
      screen.getByText("Du har ikke tilgang til denne siden.")
    ).toBeTruthy()

    // The user management heading should NOT be present
    expect(screen.queryByText("Administrer brukere")).toBeNull()
  })

  it("shows a loading message while users are being fetched", async () => {
    ;(useAuth as any).mockReturnValue({
      user: { uid: "owner-1" },
      isOwner: true,
    })

    // Create a promise that never resolves during this test
    ;(getDocs as any).mockReturnValue(new Promise(() => {}))

    await act(async () => {
      render(<Admin />)
    })

    expect(screen.getByText("Laster brukere...")).toBeTruthy()
  })

  it("renders all users with their names, emails, and role badges", async () => {
    ;(useAuth as any).mockReturnValue({
      user: { uid: "owner-1" },
      isOwner: true,
    })
    ;(getDocs as any).mockResolvedValue(
      mockSnapshot([ownerUser, adminUser, regularUser])
    )

    await act(async () => {
      render(<Admin />)
    })

    // Usernames
    expect(screen.getByText("Owner")).toBeTruthy()
    expect(screen.getByText("AdminUser")).toBeTruthy()
    expect(screen.getByText("RegularUser")).toBeTruthy()

    // Emails
    expect(screen.getByText("owner@test.com")).toBeTruthy()
    expect(screen.getByText("admin@test.com")).toBeTruthy()
    expect(screen.getByText("user@test.com")).toBeTruthy()

    // Role badges
    expect(screen.getByText("owner")).toBeTruthy()
    expect(screen.getByText("admin")).toBeTruthy()
    expect(screen.getByText("user")).toBeTruthy()
  })

  it("does not show a toggle button for the owner's own entry", async () => {
    ;(useAuth as any).mockReturnValue({
      user: { uid: "owner-1" },
      isOwner: true,
    })
    ;(getDocs as any).mockResolvedValue(mockSnapshot([ownerUser, regularUser]))

    await act(async () => {
      render(<Admin />)
    })

    // Only one button should exist — for the regular user, not the owner
    const buttons = screen.getAllByRole("button")
    expect(buttons).toHaveLength(1)
    expect(buttons[0].textContent).toBe("Gjør til admin")
  })

  it("promotes a regular user to admin when the button is clicked", async () => {
    ;(useAuth as any).mockReturnValue({
      user: { uid: "owner-1" },
      isOwner: true,
    })
    ;(getDocs as any).mockResolvedValue(mockSnapshot([ownerUser, regularUser]))
    ;(updateDoc as any).mockResolvedValue(undefined)

    await act(async () => {
      render(<Admin />)
    })

    // Click "Gjør til admin"
    const promoteBtn = screen.getByText("Gjør til admin")
    await act(async () => {
      fireEvent.click(promoteBtn)
    })

    // updateDoc should have been called with the new role
    expect(updateDoc).toHaveBeenCalledTimes(1)
    expect(updateDoc).toHaveBeenCalledWith(undefined, { role: "admin" })

    // The button text should now say "Fjern admin"
    expect(screen.getByText("Fjern admin")).toBeTruthy()
    expect(screen.queryByText("Gjør til admin")).toBeNull()
  })

  it("demotes an admin to regular user when the button is clicked", async () => {
    ;(useAuth as any).mockReturnValue({
      user: { uid: "owner-1" },
      isOwner: true,
    })
    ;(getDocs as any).mockResolvedValue(mockSnapshot([ownerUser, adminUser]))
    ;(updateDoc as any).mockResolvedValue(undefined)

    await act(async () => {
      render(<Admin />)
    })

    const demoteBtn = screen.getByText("Fjern admin")
    await act(async () => {
      fireEvent.click(demoteBtn)
    })

    expect(updateDoc).toHaveBeenCalledTimes(1)
    expect(updateDoc).toHaveBeenCalledWith(undefined, { role: "user" })

    // After demotion the button should say "Gjør til admin"
    expect(screen.getByText("Gjør til admin")).toBeTruthy()
  })

  it("filters the user list when typing in the search box", async () => {
    ;(useAuth as any).mockReturnValue({
      user: { uid: "owner-1" },
      isOwner: true,
    })
    ;(getDocs as any).mockResolvedValue(
      mockSnapshot([ownerUser, regularUser, regularUser2])
    )

    await act(async () => {
      render(<Admin />)
    })

    // All three users should be visible initially
    expect(screen.getByText("Owner")).toBeTruthy()
    expect(screen.getByText("RegularUser")).toBeTruthy()
    expect(screen.getByText("Anna")).toBeTruthy()

    // Type "anna" into the search box
    const searchInput = screen.getByPlaceholderText(
      "Søk etter brukernavn eller e-post..."
    )
    await act(async () => {
      fireEvent.change(searchInput, { target: { value: "anna" } })
    })

    // Only Anna should remain visible
    expect(screen.getByText("Anna")).toBeTruthy()
    expect(screen.queryByText("Owner")).toBeNull()
    expect(screen.queryByText("RegularUser")).toBeNull()
  })

  it("shows 'Ingen brukere funnet.' when search matches no one", async () => {
    ;(useAuth as any).mockReturnValue({
      user: { uid: "owner-1" },
      isOwner: true,
    })
    ;(getDocs as any).mockResolvedValue(mockSnapshot([ownerUser, regularUser]))

    await act(async () => {
      render(<Admin />)
    })

    const searchInput = screen.getByPlaceholderText(
      "Søk etter brukernavn eller e-post..."
    )
    await act(async () => {
      fireEvent.change(searchInput, { target: { value: "nonexistent" } })
    })

    expect(screen.getByText("Ingen brukere funnet.")).toBeTruthy()
  })

  it("does not show a toggle button for users with owner role", async () => {
    const secondOwner = { uid: "owner-2", email: "owner2@test.com", username: "Owner2", role: "owner" }
    ;(useAuth as any).mockReturnValue({
      user: { uid: "owner-1" },
      isOwner: true,
    })
    ;(getDocs as any).mockResolvedValue(
      mockSnapshot([ownerUser, secondOwner, regularUser])
    )

    await act(async () => {
      render(<Admin />)
    })

    // Only the regular user should have a button
    const buttons = screen.getAllByRole("button")
    expect(buttons).toHaveLength(1)
    expect(buttons[0].textContent).toBe("Gjør til admin")
  })
})
