import { Controller } from "@hotwired/stimulus"

export default class extends Controller {
  static targets = ["button", "label"]
  static values = { id: String, count: Number }

  connect() {
    if (this.idValue && this.countValue > 0) {
      this.buttonTarget.classList.remove("hidden")
      this.labelTarget.textContent = `Cart (${this.countValue})`
    } else {
      this.buttonTarget.classList.add("hidden")
    }
  }
}