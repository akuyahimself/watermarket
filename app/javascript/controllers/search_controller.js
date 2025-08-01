import { Controller } from "@hotwired/stimulus"
import { Turbo } from "@hotwired/turbo-rails"

export default class extends Controller {
  static targets = ["input"]

  connect() {
    this.debounceSearch = this.debounce(this.performSearch.bind(this), 800)
    
    document.addEventListener("filter:updated", this.handleFilterUpdate.bind(this))
  }

  disconnect() {
    document.removeEventListener("filter:updated", this.handleFilterUpdate.bind(this))
  }

  search(event) {
    const isEnter = event.type === "keydown" && event.key === "Enter"
    if (isEnter) {
      event.preventDefault()
      this.performSearch(true)
    } else if (event.type === "input") {
      this.debounceSearch(false)
    }
  }

  clear() {
    this.inputTarget.value = ""
    const url = new URL(window.location)
    
    url.searchParams.delete("search")
    url.searchParams.delete("confirmed_search")

    // preserve current filter status
    const currentStatus = this.getCurrentFilterStatus()
    if (currentStatus) {
      url.searchParams.set("filter_status", currentStatus)
    } else {
      url.searchParams.delete("filter_status")
    }

    console.log("Clear URL:", url.toString())
    
    document.dispatchEvent(new CustomEvent("search:updated", {
      detail: {
        currentStatus: currentStatus,
        url: url.toString()
      }
    }))

    this.performRequest(url.toString())
  }

  handleFilterUpdate(event) {
    // don't perform our own request if filter is handling it
    // just stay in sync
  }

  performSearch(confirmed = false) {
    const searchValue = this.inputTarget.value.trim()
    const url = new URL(window.location)
    
    url.searchParams.delete("search")
    url.searchParams.delete("confirmed_search")
    
    if (searchValue) {
      url.searchParams.set("search", searchValue)
      if (confirmed) {
        url.searchParams.set("confirmed_search", "true")
      }
    }

    const currentStatus = this.getCurrentFilterStatus()
    if (currentStatus) {
      url.searchParams.set("filter_status", currentStatus)
    } else {
      url.searchParams.delete("filter_status")
    }

    console.log("Search URL:", url.toString())
    
    document.dispatchEvent(new CustomEvent("search:updated", {
      detail: {
        currentStatus: currentStatus,
        url: url.toString()
      }
    }))

    this.performRequest(url.toString())
  }

  getCurrentFilterStatus() {
    const url = new URL(window.location)
    return url.searchParams.get("filter_status")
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
      console.error("Search request failed:", error)
      window.location.href = url
    })
  }

  debounce(func, wait) {
    let timeout
    return function (...args) {
      clearTimeout(timeout)
      timeout = setTimeout(() => func.apply(this, args), wait)
    }
  }
}