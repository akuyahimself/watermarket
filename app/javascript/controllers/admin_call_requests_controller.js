import { Controller } from "@hotwired/stimulus"
import consumer from "channels/consumer"

export default class extends Controller {
  static targets = [
    "toggleButton", 
    "toggleText", 
    "expandIcon", 
    "pendingList"
  ]

  connect() {
    console.log("🛠️ CallRequests controller connected")
    
    this.expanded = false
    this.animateInitialRows()
    this.refreshUI()
    document.addEventListener('turbo:submit-end', (event) => {
      if (event.detail.success && event.detail.fetchResponse?.response?.url.includes('mark_as_done')) {
        const requestId = event.detail.fetchResponse.response.url.match(/call_requests\/(\d+)/)?.[1]
        if (requestId) {
          this.handleRequestCompleted({ detail: { requestId } })
        }
      }
    })

    this.subscription = consumer.subscriptions.create(
      "CallRequestsChannel",
      {
        initialized() {
          console.log("🛠️ Initializing CallRequests subscription")
        },

        connected() {
          console.log("✅ Connected to CallRequestsChannel")
        },

        disconnected() {
          console.log("❌ Disconnected from CallRequestsChannel")
        },

        rejected() {
          console.log("🚫 CallRequests subscription rejected")
        },

        received: (data) => {
          console.log("📩 Received call request data:", data)
          
          if (data.type === "call_request") {
            this.handleNewCallRequest(data.html)
          } else {
            console.log("⚠️ Unknown data type received:", data.type)
          }
        }
      }
    )
  }

  animateInitialRows() {
    const visibleRows = this.pendingListTarget.querySelectorAll('tr:not(.hidden)')
    if (visibleRows.length === 0) return

    visibleRows.forEach((row, index) => {
      row.style.opacity = '0'
      row.style.transform = 'translateY(20px)'
      
      setTimeout(() => {
        row.style.transition = 'all 0.5s ease-out'
        row.style.opacity = '1'
        row.style.transform = 'translateY(0)'
      }, index * 100)
    })
  }

  toggleAll() {
    if (this.expanded) {
      this.collapseAll()
    } else {
      this.expandAll()
    }
  }

  expandAll() {
    this.expanded = true
    this.toggleButtonTarget.setAttribute('aria-expanded', 'true')
    this.toggleTextTarget.innerHTML = "Show Less"
    this.expandIconTarget.style.transform = "rotate(180deg)"
    this.toggleButtonTarget.classList.add("animate-pulse")
    
    const hiddenRows = this.pendingListTarget.querySelectorAll('tr.hidden')
    hiddenRows.forEach((row, index) => {
      row.style.opacity = '0'
      row.style.transform = 'translateY(-20px)'
      row.classList.remove('hidden')
      
      setTimeout(() => {
        row.style.transition = 'all 0.6s cubic-bezier(0.4, 0, 0.2, 1)'
        row.style.opacity = '1'
        row.style.transform = 'translateY(0)'
      }, index * 80)
    })

    setTimeout(() => {
      this.toggleButtonTarget.classList.remove("animate-pulse")
    }, 2000)
  }

  collapseAll() {
    this.expanded = false
    this.toggleButtonTarget.setAttribute('aria-expanded', 'false')
    this.updateToggleText()
    this.expandIconTarget.style.transform = "rotate(0deg)"
    this.toggleButtonTarget.classList.add("animate-pulse")
    
    const allRows = this.pendingListTarget.querySelectorAll('tr')
    const rowsToHide = Array.from(allRows).slice(5) // Hide everything after the first 5
    
    rowsToHide.forEach((row, index) => {
      setTimeout(() => {
        row.style.transition = 'all 0.4s ease-in'
        row.style.opacity = '0'
        row.style.transform = 'translateY(-20px)'
        
        setTimeout(() => {
          row.classList.add('hidden')
          row.style.transform = 'translateY(0)'
        }, 400)
      }, index * 60)
    })

    const firstFiveRows = Array.from(allRows).slice(0, 5)
    firstFiveRows.forEach((row) => {
      row.classList.remove('hidden')
      row.style.opacity = '1'
      row.style.transform = 'translateY(0)'
    })

    setTimeout(() => {
      this.toggleButtonTarget.classList.remove("animate-pulse")
    }, 1500)

    this.pendingListTarget.scrollIntoView({ 
      behavior: 'smooth', 
      block: 'start' 
    })
  }

  handleRequestCompleted(event) {
    const requestId = event.detail.requestId
    const requestRow = document.getElementById(`call_request_${requestId}`)
    
    if (requestRow) {
      requestRow.style.transition = 'all 0.8s cubic-bezier(0.4, 0, 0.2, 1)'
      requestRow.style.transform = 'translateX(100%)'
      requestRow.style.opacity = '0'
      
      setTimeout(() => {
        requestRow.remove()
        
        // if not expanded, immediately show next hidden row to maintain 5 visible
        if (!this.expanded) {
          this.showNextHiddenRowImmediately()
        }
        
        this.refreshUI()
      }, 800)
      
      this.showSuccessNotification(requestId)
    }
  }

  showNextHiddenRowImmediately() {
    const visibleRows = this.pendingListTarget.querySelectorAll('tr:not(.hidden)')
    const hiddenRows = this.pendingListTarget.querySelectorAll('tr.hidden')
    
    if (visibleRows.length < 5 && hiddenRows.length > 0) {
      const nextRow = hiddenRows[0]
      nextRow.style.opacity = '0'
      nextRow.style.transform = 'translateY(-20px)'
      nextRow.classList.remove('hidden')
      
      setTimeout(() => {
        nextRow.style.transition = 'all 0.5s ease-out'
        nextRow.style.opacity = '1'
        nextRow.style.transform = 'translateY(0)'
      }, 100)
    }
  }

  updateRequestCounts() {
    const totalRows = this.pendingListTarget.querySelectorAll('tr').length
    const countElements = document.querySelectorAll('[data-pending-count]')
    
    countElements.forEach(element => {
      element.textContent = totalRows
    })
  }

  updateToggleText() {
    const totalRows = this.pendingListTarget.querySelectorAll('tr').length
    this.toggleTextTarget.innerHTML = `View All <span data-pending-count>${totalRows}</span> Requests`
  }

  refreshUI() {
    this.updateRequestCounts()
    this.updateToggleText()
    const totalRows = this.pendingListTarget.querySelectorAll('tr').length
    
    // hide toggle button if 5 or fewer total rows
    if (totalRows <= 5) {
      this.toggleButtonTarget?.classList.add('hidden')
    } else {
      this.toggleButtonTarget?.classList.remove('hidden')
    }
    
    // if not expanded, ensure only first 5 rows are visible
    if (!this.expanded) {
      this.limitVisibleRows()
    }
  }

  limitVisibleRows() {
    const allRows = this.pendingListTarget.querySelectorAll('tr')
    allRows.forEach((row, index) => {
      if (index < 5) {
        row.classList.remove('hidden')
      } else {
        row.classList.add('hidden')
      }
    })
  }

  showSuccessNotification(requestId) {
    const notification = document.createElement('div')
    notification.className = 'fixed top-4 right-4 bg-green-500 text-white px-6 py-3 rounded-lg shadow-lg z-50 transform translate-x-full transition-transform duration-300'
    notification.innerHTML = `
      <div class="flex items-center">
        <svg class="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"></path>
        </svg>
        Call request completed successfully!
      </div>
    `
    
    document.body.appendChild(notification)
    
    setTimeout(() => {
      notification.style.transform = 'translateX(0)'
    }, 100)
    
    setTimeout(() => {
      notification.style.transform = 'translateX(100%)'
      setTimeout(() => {
        document.body.removeChild(notification)
      }, 300)
    }, 3000)
  }

  handleRowHover(event) {
    const row = event.currentTarget
    const icon = row.querySelector('.bg-gradient-to-r')
    
    if (icon) {
      icon.style.transform = 'scale(1.1) rotate(5deg)'
    }
  }

  handleRowLeave(event) {
    const row = event.currentTarget
    const icon = row.querySelector('.bg-gradient-to-r')
    
    if (icon) {
      icon.style.transform = 'scale(1) rotate(0deg)'
    }
  }

  handleNewCallRequest(html) {
    console.log("📝 Handling new call request")
    const container = document.getElementById("pending_call_requests")
    
    if (container) {
      if (container.tagName === "TBODY") {
        container.insertAdjacentHTML("afterbegin", html)
        console.log("✅ Call request appended to tbody")
        const newRow = container.firstElementChild
        newRow.style.opacity = '0'
        newRow.style.transform = 'translateY(-20px)'
        setTimeout(() => {
          newRow.style.transition = 'all 0.5s ease-out'
          newRow.style.opacity = '1'
          newRow.style.transform = 'translateY(0)'
        }, 100)
        this.refreshUI()
      } else {
        const table = `
          <div class="overflow-hidden rounded-2xl border border-gray-200 shadow-lg">
            <table class="min-w-full divide-y divide-gray-200">
              <thead class="bg-gradient-to-r from-gray-50 to-gray-100">
                <tr>
                  <th class="px-8 py-4 text-left text-sm font-bold text-gray-700 uppercase tracking-wider">
                    <div class="flex items-center">
                      <svg class="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z"></path>
                      </svg>
                      Phone Number
                    </div>
                  </th>
                  <th class="px-8 py-4 text-left text-sm font-bold text-gray-700 uppercase tracking-wider">
                    <div class="flex items-center">
                      <svg class="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"></path>
                      </svg>
                      Requested At
                    </div>
                  </th>
                  <th class="px-8 py-4 text-left text-sm font-bold text-gray-700 uppercase tracking-wider">
                    <div class="flex items-center">
                      <svg class="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"></path>
                      </svg>
                      Status
                    </div>
                  </th>
                  <th class="px-8 py-4 text-left text-sm font-bold text-gray-700 uppercase tracking-wider">
                    <div class="flex items-center">
                      <svg class="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 10V3L4 14h7v7l9-11h-7z"></path>
                      </svg>
                      Actions
                    </div>
                  </th>
                </tr>
              </thead>
              <tbody class="bg-white divide-y divide-gray-100" id="pending_call_requests" data-admin-call-requests-target="pendingList">
                ${html}
              </tbody>
            </table>
          </div>
        `
        container.outerHTML = table
        console.log("✅ Replaced empty state with table containing new call request")
        const newTbody = document.getElementById("pending_call_requests")
        const newRow = newTbody.firstElementChild
        newRow.style.opacity = '0'
        newRow.style.transform = 'translateY(-20px)'
        setTimeout(() => {
          newRow.style.transition = 'all 0.5s ease-out'
          newRow.style.opacity = '1'
          newRow.style.transform = 'translateY(0)'
        }, 100)
        this.refreshUI()
      }
    } else {
      console.log("❌ Pending call requests container not found")
    }
  }

  disconnect() {
    console.log("📤 Unsubscribing from CallRequestsChannel")
    this.subscription?.unsubscribe()
  }
}