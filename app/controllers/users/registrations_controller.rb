class Users::RegistrationsController < Devise::RegistrationsController
  def create
    super do |resource|
      # transfer guest cart to user
      if session[:cart_id].present?
        guest_cart = Cart.find_by(id: session[:cart_id])
        if guest_cart
          if resource.cart.present?
            guest_cart.line_items.each do |item|
              current_item = resource.cart.line_items.find_by(product_id: item.product_id)
              if current_item
                current_item.quantity += item.quantity
                current_item.save
              else
                item.update(cart: resource.cart)
              end
            end
            guest_cart.destroy
          else
            guest_cart.update(user: resource)
            resource.cart = guest_cart
          end
          session.delete(:cart_id)
        end
      end

      # transfer guest orders to user based on email
      Order.where(email: resource.email, user_id: nil).update_all(user_id: resource.id)
    end
  end
end
