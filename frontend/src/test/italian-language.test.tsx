// @vitest-environment jsdom
import { describe, it, expect, beforeEach } from "vitest"
import i18n from "../lib/i18n"

describe("Italian Language Support", () => {
  beforeEach(() => {
    // Reset language to Norwegian before each test
    i18n.changeLanguage("no")
  })

  describe("Italian translations exist", () => {
    it("has all main translation sections", () => {
      const italianTranslations = i18n.getResourceBundle("it", "translation")

      expect(italianTranslations.app).toBeDefined()
      expect(italianTranslations.nav).toBeDefined()
      expect(italianTranslations.recipe).toBeDefined()
      expect(italianTranslations.favorites).toBeDefined()
      expect(italianTranslations.profile).toBeDefined()
    })

    it("has correct Italian app title", () => {
      const italianTranslations = i18n.getResourceBundle("it", "translation")
      expect(italianTranslations.app.title).toBe("Cucina Studente")
    })
  })

  describe("Language switching", () => {
    it("can switch to Italian", () => {
      i18n.changeLanguage("it")
      expect(i18n.language).toBe("it")
    })

    it("translates 'Your Favorites' to Italian", () => {
      i18n.changeLanguage("it")
      expect(i18n.t("favorites.yourFavorites")).toBe("I tuoi preferiti")
    })

    it("translates 'My Recipes' to Italian", () => {
      i18n.changeLanguage("it")
      expect(i18n.t("profile.myRecipes")).toBe("Le mie ricette")
    })
  })

  describe("Category translations", () => {
    it("translates categories to Italian", () => {
      i18n.changeLanguage("it")

      expect(i18n.t("category.breakfast")).toBe("Colazione")
      expect(i18n.t("category.lunch")).toBe("Pranzo")
      expect(i18n.t("category.dinner")).toBe("Cena")
      expect(i18n.t("category.dessert")).toBe("Dolce")
    })
  })

  describe("Difficulty translations", () => {
    it("translates difficulty levels to Italian", () => {
      i18n.changeLanguage("it")

      expect(i18n.t("difficulty.easy")).toBe("Facile")
      expect(i18n.t("difficulty.medium")).toBe("Medio")
      expect(i18n.t("difficulty.hard")).toBe("Difficile")
    })
  })

  describe("Navigation translations", () => {
    it("translates navigation items to Italian", () => {
      i18n.changeLanguage("it")

      expect(i18n.t("nav.favorites")).toBe("Preferiti")
      expect(i18n.t("nav.profile")).toBe("Profilo")
      expect(i18n.t("nav.logout")).toBe("Esci")
    })
  })

  describe("Norwegian vs Italian", () => {
    it("has different translations for Norwegian and Italian", () => {
      i18n.changeLanguage("no")
      const norwegianTitle = i18n.t("app.title")
      const norwegianFavorites = i18n.t("favorites.yourFavorites")

      i18n.changeLanguage("it")
      const italianTitle = i18n.t("app.title")
      const italianFavorites = i18n.t("favorites.yourFavorites")

      expect(norwegianTitle).toBe("Studentkjøkkenet")
      expect(italianTitle).toBe("Cucina Studente")
      expect(norwegianFavorites).toBe("Dine favoritter")
      expect(italianFavorites).toBe("I tuoi preferiti")
    })
  })
})
