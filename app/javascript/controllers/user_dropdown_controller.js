// app/javascript/controllers/user_dropdown_controller.js
import { Controller } from "@hotwired/stimulus"

export default class extends Controller {
  static targets = ["menu", "arrow"]
  
  connect() {
    console.log("👤 UserDropdown controller connected")
    document.addEventListener("click", this.closeOnOutsideClick.bind(this))
    this.isOpen = false
    
    const cartContainer = document.getElementById("cart_button_container")
    if (cartContainer) {
      cartContainer.classList.add("fixed", "top-24", "right-4", "z-50", "transition-all", "duration-300", "ease-out")
      console.log("👤 Cart container initialized", { classes: cartContainer.className })
    }
  }

  disconnect() {
    console.log("👤 UserDropdown controller disconnected")
    document.removeEventListener("click", this.closeOnOutsideClick.bind(this))
    this.close()
  }

  toggle() {
    console.log("👤 Toggling user dropdown")
    if (this.isOpen) {
      this.close()
    } else {
      this.open()
    }
  }

  open() {
    console.log("👤 Opening dropdown")
    this.isOpen = true
    
    this.arrowTarget.style.transform = "rotate(180deg)"
    
    this.menuTarget.classList.remove("pointer-events-none")
    
    requestAnimationFrame(() => {
      this.menuTarget.classList.remove("scale-y-0", "opacity-0")
      this.menuTarget.classList.add("scale-y-100", "opacity-100")
    })
    
    const cartContainer = document.getElementById("cart_button_container")
    if (cartContainer) {
      console.log("👤 Moving cart container down", { 
        currentClasses: cartContainer.className,
        hasTop24: cartContainer.classList.contains('top-24')
      })
      
      cartContainer.classList.remove("top-24")
      cartContainer.classList.add("top-42")
      
      console.log("👤 Cart container moved down", {
        newClasses: cartContainer.className,
        computedTop: getComputedStyle(cartContainer).top
      })
    }
  }

  close() {
    console.log("👤 Closing dropdown")
    this.isOpen = false
    
    this.arrowTarget.style.transform = "rotate(0deg)"
    
    this.menuTarget.classList.remove("scale-y-100", "opacity-100")
    this.menuTarget.classList.add("scale-y-0", "opacity-0")
    
    const cartContainer = document.getElementById("cart_button_container")
    if (cartContainer) {
      console.log("👤 Moving cart container back up", {
        currentClasses: cartContainer.className,
        hasTop48: cartContainer.classList.contains('top-42')
      })
      
      cartContainer.classList.remove("top-42")
      cartContainer.classList.add("top-24") // 6rem equivalent (original position)
      
      console.log("👤 Cart container moved back up", {
        newClasses: cartContainer.className,
        computedTop: getComputedStyle(cartContainer).top
      })
    }
    
    setTimeout(() => {
      if (!this.isOpen) { 
        this.menuTarget.classList.add("pointer-events-none")
      }
    }, 300)
  }

  closeOnOutsideClick(event) {
    if (!this.element.contains(event.target) && this.isOpen) {
      console.log("👤 Closing user dropdown due to outside click")
      this.close()
    }
  }
}