Rails.application.routes.draw do
  get "support_messages/create"
  get "support_conversations/index"
  get "support_conversations/show"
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
  resources :call_requests, only: [ :create ]

  resources :products do
    member do
      get :button
    end
    resources :comments, only: [ :create, :destroy ]
  end

  resources :support_conversations, only: [ :index, :show ] do
    resources :support_messages, only: [ :create ]
    member do
      delete :clear
    end
  end

  namespace :admin do
    resources :call_requests, only: [ :index ] do
      member do
        patch :mark_as_done
      end
    end
  end

  root "store#index", as: "root"
  get "about", to: "store#about", as: "about"
  get "contacts", to: "store#contacts", as: "contacts"
  get "up" => "rails/health#show", as: :rails_health_check
end
