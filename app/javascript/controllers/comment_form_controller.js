import { Controller } from "@hotwired/stimulus"

export default class extends Controller {
  static targets = ["rating", "star", "text", "charCount", "submitButton", "ratingError"]
  
  connect() {
    console.log("🖊️ CommentForm controller connected")
    this.updateCharCount()
    this.updateStars()
    this.validateForm()
  }
  
  updateStars() {
    console.log("⭐ Updating star ratings")
    const radioButtons = this.ratingTarget.querySelectorAll('input[type="radio"]')
    const selectedRating = parseInt([...radioButtons].find(input => input.checked)?.value || 0)
    
    this.starTargets.forEach((star, index) => {
      const rating = index + 1
      if (rating <= selectedRating) {
        star.classList.remove("text-gray-300")
        star.classList.add("text-yellow-400", "scale-110")
      } else {
        star.classList.remove("text-yellow-400", "scale-110")
        star.classList.add("text-gray-300")
      }
    })
    this.validateForm()
  }
  
  highlightStars(event) {
    console.log("🌟 Highlighting stars on hover")
    const rating = parseInt(event.currentTarget.dataset.rating)
    
    this.starTargets.forEach((star, index) => {
      const starRating = index + 1
      if (starRating <= rating) {
        star.classList.remove("text-gray-300")
        star.classList.add("text-yellow-400", "scale-110")
      } else {
        star.classList.remove("text-yellow-400", "scale-110")
        star.classList.add("text-gray-300")
      }
    })
  }
  
  resetStars() {
    console.log("🌟 Resetting stars after hover")
    const radioButtons = this.ratingTarget.querySelectorAll('input[type="radio"]')
    const selectedRating = parseInt([...radioButtons].find(input => input.checked)?.value || 0)
    
    this.starTargets.forEach((star, index) => {
      const rating = index + 1
      if (rating <= selectedRating) {
        star.classList.remove("text-gray-300")
        star.classList.add("text-yellow-400", "scale-110")
      } else {
        star.classList.remove("text-yellow-400", "scale-110")
        star.classList.add("text-gray-300")
      }
    })
  }
  
  selectRating(event) {
    console.log("⭐ Selecting star rating")
    const rating = parseInt(event.currentTarget.dataset.rating)
    const radioButtons = this.ratingTarget.querySelectorAll('input[type="radio"]')
    const targetRadio = [...radioButtons].find(input => parseInt(input.value) === rating)
    
    if (targetRadio) {
      radioButtons.forEach(input => input.checked = false)
      targetRadio.checked = true
      targetRadio.dispatchEvent(new Event("change", { bubbles: true }))
      this.updateStars()
    }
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
    this.validateForm()
  }
  
  validateForm() {
    console.log("✅ Validating form")
    const radioButtons = this.ratingTarget.querySelectorAll('input[type="radio"]')
    const selectedRating = [...radioButtons].find(input => input.checked)
    const hasValidText = this.textTarget.value.trim().length > 0 && this.textTarget.value.length <= 300
    const isValid = selectedRating && hasValidText
    
    if (isValid) {
      this.submitButtonTarget.disabled = false
      this.submitButtonTarget.classList.remove("bg-gray-400", "cursor-not-allowed")
      this.submitButtonTarget.classList.add("bg-green-600", "hover:bg-green-700", "hover:scale-105", "cursor-pointer")
      this.ratingErrorTarget.classList.add("hidden")
    } else {
      this.submitButtonTarget.disabled = true
      this.submitButtonTarget.classList.remove("bg-green-600", "hover:bg-green-700", "hover:scale-105", "cursor-pointer")
      this.submitButtonTarget.classList.add("bg-gray-400", "cursor-not-allowed")
      
      if (!selectedRating) {
        this.ratingErrorTarget.classList.remove("hidden")
      } else {
        this.ratingErrorTarget.classList.add("hidden")
      }
    }
  }
  
  resetForm() {
    console.log("🔄 Resetting form")
    const radioButtons = this.ratingTarget.querySelectorAll('input[type="radio"]')
    radioButtons.forEach(input => input.checked = false)
    this.textTarget.value = ""
    
    this.starTargets.forEach(star => {
      star.classList.remove("text-yellow-400", "scale-110")
      star.classList.add("text-gray-300")
    })
    
    this.updateCharCount()
    this.validateForm()
  }
}