import { Controller } from "@hotwired/stimulus"

export default class extends Controller {
  static targets = ["rating", "star", "text", "charCount"]

  connect() {
    console.log("🖊️ CommentForm controller connected")
    this.updateCharCount()
    this.updateStars()
  }

  updateStars() {
    console.log("⭐ Updating star ratings")
    const selectedRating = this.ratingTargets.find(input => input.checked)?.value || 0
    this.starTargets.forEach((star, index) => {
      if (index < selectedRating) {
        star.classList.remove("text-gray-300")
        star.classList.add("text-yellow-400")
      } else {
        star.classList.remove("text-yellow-400")
        star.classList.add("text-gray-300")
      }
    })
  }

  updateCharCount() {
    console.log("🖊️ Updating character count")
    const length = this.textTarget.value.length
    this.charCountTarget.textContent = `${length}/300 characters`
    if (length > 300) {
      this.charCountTarget.classList.add("text-red-500")
    } else {
      this.charCountTarget.classList.remove("text-red-500")
    }
  }
}