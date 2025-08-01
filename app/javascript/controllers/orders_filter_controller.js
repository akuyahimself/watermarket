import { Controller } from "@hotwired/stimulus"
import { Turbo } from "@hotwired/turbo-rails"

export default class extends Controller {
  static targets = ["dropdown", "button", "currentFilter"]
  static values = { currentStatus: String }

  connect() {
    this.updateButtonText()
    document.addEventListener("click", this.closeOnClickOutside.bind(this))
  }

  disconnect() {
    document.removeEventListener("click", this.closeOnClickOutside.bind(this))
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

  applyFilter(status) {
    const url = new URL(window.location)
    
    const currentSearch = url.searchParams.get("search")
    const currentConfirmedSearch = url.searchParams.get("confirmed_search")
    
    if (status) {
      url.searchParams.set("filter_status", status)
    } else {
      url.searchParams.delete("filter_status")
    }

    this.currentStatusValue = status
    this.updateButtonText()

    fetch(url.toString(), {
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
    })
    .catch(error => {
      console.error("Filter request failed:", error)
      window.location.href = url.toString()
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