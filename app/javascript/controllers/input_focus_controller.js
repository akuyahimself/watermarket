// app/javascript/controllers/input_focus_controller.js
import { Controller } from "@hotwired/stimulus"

export default class extends Controller {
  static targets = ["input"]

  connect() {
    this.inputTarget.addEventListener('focus', this.handleFocus.bind(this))
    this.inputTarget.addEventListener('blur', this.handleBlur.bind(this))
  }

  handleFocus() {
    this.element.classList.add('focused')
  }

  handleBlur() {
    this.element.classList.remove('focused')
  }
}