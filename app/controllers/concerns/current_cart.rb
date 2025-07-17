module CurrentCart
  extend ActiveSupport::Concern

  private

  def set_cart
    if current_user
      @cart = current_user.cart
      if @cart.nil? && session[:cart_id]
        # associate guest cart with user if no user cart exists
        guest_cart = Cart.find_by(id: session[:cart_id])
        if guest_cart
          guest_cart.update(user: current_user)
          @cart = guest_cart
          session.delete(:cart_id)
        else
          @cart = Cart.create(user: current_user)
        end
      elsif @cart.nil?
        @cart = Cart.create(user: current_user)
      end
    elsif session[:cart_id]
      @cart = Cart.find_by(id: session[:cart_id]) || Cart.create
      session[:cart_id] = @cart.id
    else
      @cart = Cart.create
      session[:cart_id] = @cart.id
    end
  end
end
