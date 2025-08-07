import { Controller } from "@hotwired/stimulus"

export default class extends Controller {
  static targets = ["menu"]

  connect() {
    console.log("Conversation dropdown controller connected")
  }

  toggle(event) {
    event.stopPropagation()
    console.log("Toggling dropdown menu")
    this.menuTarget.classList.toggle("hidden")
  }

  clearChat(event) {
    const conversationId = event.currentTarget.dataset.conversationId
    console.log(`Clearing chat for conversation ${conversationId}`)

    fetch(`/support_conversations/${conversationId}/clear`, {
      method: "DELETE",
      headers: {
        "X-CSRF-Token": document.querySelector('meta[name="csrf-token"]').content,
        "Accept": "text/vnd.turbo-stream.html"
      }
    }).then(response => {
      if (response.ok) {
        return response.text().then(turboStream => {
          const parser = new DOMParser()
          const doc = parser.parseFromString(turboStream, "text/html")
          const turboStreams = doc.querySelectorAll('turbo-stream')
          turboStreams.forEach(stream => {
            const targetId = stream.getAttribute('target')
            const action = stream.getAttribute('action')
            const template = stream.querySelector('template').innerHTML
            if (action === 'remove') {
              const element = document.getElementById(targetId)
              if (element) element.remove()
            } else if (action === 'update') {
              const element = document.getElementById(targetId)
              if (element) element.innerHTML = template
            }
          })
          console.log("Chat cleared successfully")
        })
      } else {
        console.error("Failed to clear chat")
      }
    }).catch(error => {
      console.error("Error clearing chat:", error)
    })

    this.menuTarget.classList.add("hidden")
  }

  closeOnOutsideClick(event) {
    if (!this.element.contains(event.target)) {
      this.menuTarget.classList.add("hidden")
    }
  }
}