Rails.application.routes.draw do
  resources :orders do
    get "success", on: :collection
  end
  resources :line_items
  resources :carts
  resources :products

  root "store#index", as: "root"
  get "about", to: "store#about", as: "about"
  get "contacts", to: "store#contacts", as: "contacts"
  get "up" => "rails/health#show", as: :rails_health_check
end
