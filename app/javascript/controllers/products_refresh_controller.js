// app/javascript/controllers/products_refresh_controller.js
import { Controller } from "@hotwired/stimulus"

export default class extends Controller {
  connect() {
    this.refreshProducts()
  }

  refreshProducts() {
    fetch(window.location.pathname + '?refresh_all=true', {
      method: 'GET',
      headers: {
        'Accept': 'text/vnd.turbo-stream.html',
        'X-Requested-With': 'XMLHttpRequest'
      }
    })
    .then(response => response.text())
    .then(html => {
      if (html.trim()) {
        Turbo.renderStreamMessage(html)
      }
    })
    .catch(error => {
      console.log('Products refresh failed:', error)
    })
  }
}