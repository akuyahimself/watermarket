Rails.application.routes.draw do
  devise_for :users, controllers: { sessions: "users/sessions" }

  get "/orders/success", to: "orders#success", as: :success_orders

  resources :orders do
    member do
      post :ship
      post :cancel_shipping
    end
  end

  resources :line_items

  resources :carts

  resources :products do
    member do
      get :button
    end
  end

  root "store#index", as: "root"
  get "about", to: "store#about", as: "about"
  get "contacts", to: "store#contacts", as: "contacts"
  get "up" => "rails/health#show", as: :rails_health_check
end
