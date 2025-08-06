import { Controller } from "@hotwired/stimulus"

export default class extends Controller {
  static targets = ["form"]
  static values = { context: String }

  connect() {
    if (this.contextValue === "signup" || this.contextValue === "login") {
      if (performance.navigation.type === 1) { // Manual reload (F5 or browser refresh)
        sessionStorage.removeItem(`formErrors_${this.contextValue}`)
        sessionStorage.removeItem(`submissionTime_${this.contextValue}`)
      }
      this.restoreErrors()
    }
  }

  disconnect() {
    if (this.contextValue === "signup" || this.contextValue === "login") {
      sessionStorage.removeItem(`formErrors_${this.contextValue}`)
      sessionStorage.removeItem(`submissionTime_${this.contextValue}`)
    }
  }

  validate(event) {
    event.preventDefault()
    const form = this.formTarget
    const submitButton = event.target
    const isProfileContext = this.contextValue === "profile"
    const isPhoneContext = this.contextValue === "phone"

    form.querySelectorAll('.error-message').forEach(error => error.remove())

    if (isProfileContext || isPhoneContext) {
      submitButton.disabled = true
      submitButton.innerHTML = `
        <svg class="animate-spin -ml-1 mr-3 h-5 w-5 text-white inline" fill="none" viewBox="0 0 24 24">
          <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
          <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
        </svg>
        ${isProfileContext ? 'Updating...' : 'Submitting...'}
      `
    }

    let isValid = true
    const requiredFields = form.querySelectorAll('[required]')
    const errors = []

    requiredFields.forEach(field => {
      if (!field.value.trim()) {
        isValid = false
        field.classList.add('border-red-500')
        field.classList.remove('border-gray-200')
        const errorMessage = `${this.getFieldLabel(field)} is required`
        this.showError(field, errorMessage)
        errors.push({ field: field.name, message: errorMessage })
      } else {
        field.classList.remove('border-red-500')
        field.classList.add('border-gray-200')
      }
    })

    const emailField = form.querySelector('[type="email"]')
    if (emailField && emailField.value) {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
      if (!emailRegex.test(emailField.value)) {
        isValid = false
        emailField.classList.add('border-red-500')
        const errorMessage = 'Please enter a valid email address'
        this.showError(emailField, errorMessage)
        errors.push({ field: emailField.name, message: errorMessage })
      }
    }

    // phone number format (optional)
    const phoneField = form.querySelector('[name*="phone_number"]')
    if (phoneField && phoneField.value.trim()) {
      const phoneRegex = /^\+?[\d\s-]{7,}$/
      if (!phoneRegex.test(phoneField.value)) {
        isValid = false
        phoneField.classList.add('border-red-500')
        const errorMessage = 'Please enter a valid phone number (at least 7 digits)'
        this.showError(phoneField, errorMessage)
        errors.push({ field: phoneField.name, message: errorMessage })
      }
    }

    // password and confirmation (optional in profile context)
    const passwordField = form.querySelector('[name*="password"]:not([name*="current"])')
    const confirmField = form.querySelector('[name*="password_confirmation"]')
    if (passwordField && confirmField && passwordField.value.trim()) {
      if (passwordField.value.length < 6) {
        isValid = false
        passwordField.classList.add('border-red-500')
        const errorMessage = 'Password must be at least 6 characters'
        this.showError(passwordField, errorMessage)
        errors.push({ field: passwordField.name, message: errorMessage })
      } else if (passwordField.value !== confirmField.value) {
        isValid = false
        confirmField.classList.add('border-red-500')
        const errorMessage = 'Passwords do not match'
        this.showError(confirmField, errorMessage)
        errors.push({ field: confirmField.name, message: errorMessage })
      }
    } else if (confirmField && confirmField.value.trim() && !passwordField.value.trim()) {
      isValid = false
      confirmField.classList.add('border-red-500')
      const errorMessage = 'Password is required if confirmation is provided'
      this.showError(confirmField, errorMessage)
      errors.push({ field: confirmField.name, message: errorMessage })
    }

    if (!isValid) {
      if (isProfileContext || isPhoneContext) {
        submitButton.disabled = false
        submitButton.innerHTML = isProfileContext ? 'Update Profile' : 'Request Callback'
        this.showNotification('Please fix the errors below', 'error')
      } else {
        // Store errors and submission time in sessionStorage for signup/login
        sessionStorage.setItem(`formErrors_${this.contextValue}`, JSON.stringify(errors))
        sessionStorage.setItem(`submissionTime_${this.contextValue}`, Date.now().toString())
        form.submit()
      }
    } else {
      // Clear errors from sessionStorage if valid
      if (!isProfileContext && !isPhoneContext) {
        sessionStorage.removeItem(`formErrors_${this.contextValue}`)
        sessionStorage.removeItem(`submissionTime_${this.contextValue}`)
      }
      form.submit()
    }
  }

  restoreErrors() {
    const submissionTime = sessionStorage.getItem(`submissionTime_${this.contextValue}`)
    const timeSinceSubmission = submissionTime ? Date.now() - parseInt(submissionTime) : Infinity
    const maxErrorDisplayTime = 5000 // 5 seconds

    if (timeSinceSubmission < maxErrorDisplayTime) {
      const errors = JSON.parse(sessionStorage.getItem(`formErrors_${this.contextValue}`)) || []
      errors.forEach(({ field, message }) => {
        const input = this.formTarget.querySelector(`[name="${field}"]`)
        if (input) {
          input.classList.add('border-red-500')
          input.classList.remove('border-gray-200')
          this.showError(input, message)
        }
      })
    } else {
      sessionStorage.removeItem(`formErrors_${this.contextValue}`)
      sessionStorage.removeItem(`submissionTime_${this.contextValue}`)
    }
  }

  showError(field, message) {
    const formGroup = field.closest('.form-group')
    const existingError = formGroup.querySelector('.error-message')
    if (existingError) {
      existingError.remove()
    }

    const errorDiv = document.createElement('p')
    errorDiv.className = 'mt-2 text-sm text-red-600 flex items-center error-message'
    errorDiv.innerHTML = `
      <svg class="w-4 h-4 mr-1" fill="currentColor" viewBox="0 0 20 20">
        <path fill-rule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clip-rule="evenodd"></path>
      </svg>
      ${message}
    `
    formGroup.appendChild(errorDiv)
  }

  showNotification(message, type = 'success') {
    const notification = document.createElement('div')
    notification.className = `fixed top-4 right-4 z-50 p-4 rounded-lg shadow-lg transition-all duration-300 transform translate-x-full ${
      type === 'success' ? 'bg-green-500 text-white' : 'bg-red-500 text-white'
    }`
    notification.innerHTML = `
      <div class="flex items-center">
        <svg class="w-5 h-5 mr-2" fill="currentColor" viewBox="0 0 20 20">
          ${type === 'success' ? 
            '<path fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clip-rule="evenodd"></path>' :
            '<path fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clip-rule="evenodd"></path>'
          }
        </svg>
        <span>${message}</span>
      </div>
    `

    document.body.appendChild(notification)

    setTimeout(() => {
      notification.classList.remove('translate-x-full')
    }, 100)

    setTimeout(() => {
      notification.classList.add('translate-x-full')
      setTimeout(() => {
        if (document.body.contains(notification)) {
          document.body.removeChild(notification)
        }
      }, 300)
    }, 3000)
  }

  getFieldLabel(field) {
    const label = this.formTarget.querySelector(`label[for="${field.id}"]`)
    return label ? label.textContent.trim().replace('*', '') : field.placeholder || field.name || 'This field'
  }
}