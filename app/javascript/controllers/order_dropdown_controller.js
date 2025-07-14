import { Controller } from "@hotwired/stimulus"

export default class extends Controller {
  static targets = ["form"]

  connect() {
    this.formTarget.classList.add("opacity-0", "translate-y-4")
    setTimeout(() => {
      this.animate()
    },70)
  }

  animate() {
    this.formTarget.classList.remove("opacity-0", "translate-y-4")
    this.formTarget.classList.add("opacity-100", "translate-y-0")
  }
}