class LineItemsController < ApplicationController
  include CurrentCart
  before_action :set_cart, only: [ :create ]
  before_action :set_line_item, only: %i[show edit update destroy]

  def index
    @line_items = LineItem.all
  end

  def show
  end

  def new
    @line_item = LineItem.new
  end

  def edit
  end

  def create
    product = Product.find(params[:product_id])
    @line_item = @cart.add_product(product)

    respond_to do |format|
      if @line_item.save
        format.turbo_stream do
          @cart.line_items.reload
          # Update both possible button locations (grid and show page)
          render turbo_stream: [
            turbo_stream.replace("product_#{product.id}_button",
              partial: "products/add_to_cart_button",
              locals: { product: product, cart: @cart }),
            turbo_stream.replace("product_show_#{product.id}_button",
              partial: "products/add_to_cart_button",
              locals: { product: product, cart: @cart }),
            turbo_stream.replace("cart_button",
              partial: "shared/cart_button",
              locals: { cart: @cart }),
            turbo_stream.replace("cart_#{@cart.reload.id}",
              partial: "carts/cart",
              locals: { cart: @cart, notice: "Product added to cart successfully." })
          ]
        end
        format.html { redirect_to root_path, notice: "Product added to cart successfully." }
      else
        format.html { redirect_to root_path, alert: "Unable to add product to cart." }
      end
    end
  end

  def update
    respond_to do |format|
      if @line_item.update(line_item_params)
        format.turbo_stream do
          render turbo_stream: [
            turbo_stream.replace("cart_#{@line_item.cart.id}",
              partial: "carts/cart",
              locals: { cart: @line_item.cart, notice: "Line item quantity updated." })
          ]
        end
        format.html { redirect_to cart_path(@line_item.cart), notice: "Line item quantity updated." }
        format.json { render :show, status: :ok, location: @line_item }
      else
        format.turbo_stream do
          render turbo_stream: [
            turbo_stream.replace("cart_#{@line_item.cart.id}",
              partial: "carts/cart",
              locals: { cart: @line_item.cart, notice: "Failed to update line item quantity." })
          ]
        end
        format.html { redirect_to cart_path(@line_item.cart), alert: "Failed to update line item quantity." }
        format.json { render json: @line_item.errors, status: :unprocessable_entity }
      end
    end
  end

  def destroy
    cart = @line_item.cart
    product_id = @line_item.product.id
    @line_item.destroy!

    # Force reload the cart to ensure fresh data
    cart.reload
    @products = Product.order(:title)

    respond_to do |format|
      format.turbo_stream do
        render turbo_stream: [
          turbo_stream.replace("cart_#{cart.id}",
            partial: "carts/cart",
            locals: { cart: cart, notice: "Product removed from cart." }),
          turbo_stream.replace("cart_button",
            partial: "shared/cart_button",
            locals: { cart: cart }),
          turbo_stream.replace("products",
            partial: "store/products_grid",
            locals: { products: @products, cart: cart }),
          # also update show page button if it exists
          turbo_stream.replace("product_show_#{product_id}_button",
            partial: "products/add_to_cart_button",
            locals: { product: Product.find(product_id), cart: cart })
        ]
      end
      format.html { redirect_to root_path, status: :see_other, notice: "Product removed from cart." }
      format.json { head :no_content }
    end
  end

  private

  def set_line_item
    @line_item = LineItem.find(params.expect(:id))
  end

  def line_item_params
    params.expect(line_item: [ :product_id, :cart_id, :quantity ])
  end
end
