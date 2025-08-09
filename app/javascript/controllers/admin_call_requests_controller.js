// app/javascript/controllers/admin_call_requests_controller.js
import { Controller } from "@hotwired/stimulus"

export default class extends Controller {
  static targets = [
    "hiddenRow", 
    "toggleButton", 
    "toggleText", 
    "expandIcon", 
    "pendingList"
  ]

  connect() {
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
    
    this.hiddenRowTargets.forEach((row, index) => {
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
    
    const rowsToHide = [...this.hiddenRowTargets].reverse()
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
        this.refreshUI()
      }, 800)
      
      this.showSuccessNotification(requestId)
    }
  }

  updateRequestCounts() {
    const remainingRows = this.pendingListTarget.querySelectorAll('tr').length
    const countElements = document.querySelectorAll('[data-pending-count]')
    
    countElements.forEach(element => {
      element.textContent = remainingRows
    })
  }

  updateToggleText() {
    const totalRows = this.pendingListTarget.querySelectorAll('tr').length
    this.toggleTextTarget.innerHTML = `View All <span data-pending-count>${totalRows}</span> Requests`
  }

  refreshUI() {
    this.updateRequestCounts()
    this.updateToggleText()
    if (this.pendingListTarget.querySelectorAll('tr').length <= 5) {
      this.toggleButtonTarget?.classList.add('hidden')
    } else {
      this.toggleButtonTarget?.classList.remove('hidden')
    }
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
}