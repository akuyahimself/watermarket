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
    @line_item = @cart.line_items.build(product: product)

    if @line_item.save
      redirect_to root_path, notice: "Product added to cart successfully."
    else
      redirect_to root_path, alert: "Unable to add product to cart."
    end
  end

  def update
    respond_to do |format|
      if @line_item.update(line_item_params)
        format.html { redirect_to @line_item, notice: "Line item was successfully updated." }
        format.json { render :show, status: :ok, location: @line_item }
      else
        format.html { render :edit, status: :unprocessable_entity }
        format.json { render json: @line_item.errors, status: :unprocessable_entity }
      end
    end
  end

  def destroy
    cart = @line_item.cart
    @line_item.destroy!
    session.delete(:cart_id) if cart.line_items.empty?

    respond_to do |format|
      format.turbo_stream do
        render turbo_stream: [
          turbo_stream.replace("cart_#{cart.id}", partial: "carts/cart", locals: { cart: cart })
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
    params.expect(line_item: [ :product_id, :cart_id ])
  end
end
