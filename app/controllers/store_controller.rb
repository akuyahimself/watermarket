class StoreController < ApplicationController
  include CurrentCart
  before_action :set_cart

  def index
    @products = Product.order(:title)

    respond_to do |format|
      format.html
      format.turbo_stream do
        if params[:refresh_all]
          render turbo_stream: [
            turbo_stream.replace("products",
              partial: "store/products_grid",
              locals: { products: @products, cart: @cart }),
            turbo_stream.replace("cart_button",
              partial: "shared/cart_button",
              locals: { cart: @cart }),
            turbo_stream.replace("cart_#{@cart.id}",
              partial: "carts/cart",
              locals: { cart: @cart })
          ]
        else
          render turbo_stream: turbo_stream.replace("products",
            partial: "store/products_grid",
            locals: { products: @products, cart: @cart })
        end
      end
    end
  end
end
