// app/javascript/controllers/phone_controller.js
import { Controller } from "@hotwired/stimulus"

export default class extends Controller {
  static targets = ["modal", "content"]

  connect() {
    console.log("🛠️ Phone controller connected")
  }

  toggle() {
    console.log("📞 Toggling phone modal")
    
    if (this.modalTarget.classList.contains("hidden")) {
      this.show()
    } else {
      this.hide()
    }
  }

  show() {
    console.log("📞 Showing modal")
    this.modalTarget.classList.remove("hidden")
    
    this.modalTarget.offsetHeight
    
    requestAnimationFrame(() => {
      this.modalTarget.classList.add("show")
    })
  }

  hide() {
    console.log("📞 Hiding modal")
    this.modalTarget.classList.remove("show")
    
    setTimeout(() => {
      this.modalTarget.classList.add("hidden")
    }, 300) 
  }

  closeOnOutsideClick(event) {
    if (event.target === this.modalTarget) {
      console.log("📞 Closing phone modal due to outside click")
      this.hide()
    }
  }
}