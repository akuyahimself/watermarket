import { Controller } from "@hotwired/stimulus"

export default class extends Controller {
  connect() {
    this.element.classList.add("opacity-0");
    setTimeout(() => {
      this.element.classList.remove("opacity-0");
      this.element.classList.add("opacity-100", "transition-opacity", "duration-500");
    }, 100);
  }

  animate() {
    this.element.classList.add("opacity-0");
    setTimeout(() => {
      this.element.classList.remove("opacity-0");
      this.element.classList.add("opacity-100", "transition-opacity", "duration-500");
    }, 100);
  }
}