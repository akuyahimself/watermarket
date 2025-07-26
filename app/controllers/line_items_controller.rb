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
          render turbo_stream: [
            turbo_stream.replace("product_#{product.id}_button",
              partial: "products/add_to_cart_button",
              locals: { product: product, cart: @cart }),
            turbo_stream.replace("cart_button",
              partial: "shared/cart_button",
              locals: { cart: @cart }),
            turbo_stream.replace("cart_#{@cart.id}",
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
    product = @line_item.product
    cart = @line_item.cart
    @line_item.destroy!
    cart.line_items.reload
    product_button_html = render_to_string(partial: "products/add_to_cart_button", formats: [ :html ], locals: { product: product, cart: cart })
    logger.debug "Destroy: Product button HTML: #{product_button_html}"

    respond_to do |format|
      format.turbo_stream do
        render turbo_stream: [
          turbo_stream.replace("cart_#{cart.id}", partial: "carts/cart", locals: { cart: cart, notice: "Line item was successfully destroyed." }),
          turbo_stream.replace("cart_button", partial: "shared/cart_button", locals: { cart: cart }),
          turbo_stream.replace("product_#{product.id}_button", partial: "products/add_to_cart_button", locals: { product: product, cart: cart })
        ]
      end
      format.html { redirect_to cart_path(cart), status: :see_other, notice: "Line item was successfully destroyed." }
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
