import { Controller } from "@hotwired/stimulus"
import { Turbo } from "@hotwired/turbo-rails"

export default class extends Controller {
  static targets = ["dropdown", "button", "currentFilter"]
  static values = { currentStatus: String }

  connect() {
    this.updateButtonText()
    document.addEventListener("click", this.closeOnClickOutside.bind(this))
    
    // Listen for search updates to maintain sync
    document.addEventListener("search:updated", this.handleSearchUpdate.bind(this))
  }

  disconnect() {
    document.removeEventListener("click", this.closeOnClickOutside.bind(this))
    document.removeEventListener("search:updated", this.handleSearchUpdate.bind(this))
  }

  toggle() {
    this.dropdownTarget.classList.toggle("hidden")
  }

  closeOnClickOutside(event) {
    if (!this.element.contains(event.target)) {
      this.dropdownTarget.classList.add("hidden")
    }
  }

  filterByDate() {
    this.applyFilter("")
    this.dropdownTarget.classList.add("hidden")
  }

  filterByStatus(event) {
    const status = event.currentTarget.dataset.status
    this.applyFilter(status)
    this.dropdownTarget.classList.add("hidden")
  }

  clear() {
    this.applyFilter("")
  }

  handleSearchUpdate(event) {
    // Keep our current status in sync when search updates
    this.currentStatusValue = event.detail.currentStatus || ""
    this.updateButtonText()
  }

  applyFilter(status) {
    const url = new URL(window.location)
    
    // Get current search parameters
    const searchParams = this.getCurrentSearchParams()
    
    // Clear all filter-related params first
    url.searchParams.delete("filter_status")
    
    // Set new filter status
    if (status) {
      url.searchParams.set("filter_status", status)
    }

    // Preserve search parameters
    if (searchParams.search) {
      url.searchParams.set("search", searchParams.search)
    } else {
      url.searchParams.delete("search")
    }
    
    if (searchParams.confirmed_search) {
      url.searchParams.set("confirmed_search", searchParams.confirmed_search)
    } else {
      url.searchParams.delete("confirmed_search")
    }

    // Update internal state
    this.currentStatusValue = status
    this.updateButtonText()

    console.log("Filter URL:", url.toString())

    // Dispatch event to notify search controller
    document.dispatchEvent(new CustomEvent("filter:updated", {
      detail: {
        currentStatus: status,
        url: url.toString()
      }
    }))

    this.performRequest(url.toString())
  }

  getCurrentSearchParams() {
    const url = new URL(window.location)
    return {
      search: url.searchParams.get("search"),
      confirmed_search: url.searchParams.get("confirmed_search")
    }
  }

  performRequest(url) {
    fetch(url, {
      method: "GET",
      headers: { 
        Accept: "text/vnd.turbo-stream.html",
        "X-Requested-With": "XMLHttpRequest"
      }
    })
    .then(response => {
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`)
      }
      return response.text()
    })
    .then(html => {
      Turbo.renderStreamMessage(html)
      // Update browser URL without page reload
      window.history.pushState({}, "", url)
    })
    .catch(error => {
      console.error("Filter request failed:", error)
      window.location.href = url
    })
  }

  updateButtonText() {
    const status = this.currentStatusValue
    let text = "Filter by date"
    
    if (status === "pending") {
      text = "Filter by status: Pending"
    } else if (status === "shipped") {
      text = "Filter by status: Shipped"
    } else if (status === "delivered") {
      text = "Filter by status: Delivered"
    }
    
    this.currentFilterTarget.textContent = text
  }
}