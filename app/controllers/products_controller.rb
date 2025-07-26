class CartsController < ApplicationController
  include CurrentCart
  before_action :authenticate_user!, only: [ :show ]
  before_action :ensure_admin, only: [ :index, :new, :create, :edit, :update, :destroy ]
  before_action :set_cart, only: [ :show ]

  def index
    @carts = Cart.all
  end

  def show
  end

  def new
    @cart = Cart.new
  end

  def edit
  end

  def create
    @cart = Cart.new(cart_params)
    respond_to do |format|
      if @cart.save
        format.html { redirect_to @cart, notice: "Cart was successfully created." }
        format.json { render :show, status: :created, location: @cart }
      else
        format.html { render :new, status: :unprocessable_entity }
        format.json { render json: @cart.errors, status: :unprocessable_entity }
      end
    end
  end

  def update
    respond_to do |format|
      if @cart.update(cart_params)
        format.html { redirect_to @cart, notice: "Cart was successfully updated." }
        format.json { render :show, status: :ok, location: @cart }
      else
        format.html { render :edit, status: :unprocessable_entity }
        format.json { render json: @cart.errors, status: :unprocessable_entity }
      end
    end
  end

  def destroy
    @cart.destroy!
    respond_to do |format|
      format.html { redirect_to carts_path, status: :see_other, notice: "Cart was successfully destroyed." }
      format.json { head :no_content }
    end
  end

  private

  def set_cart
    if current_user&.admin?
      @cart = Cart.find_by(id: params[:id])
    else
      @cart = current_user&.cart
    end
    unless @cart
      redirect_to root_path, alert: "Cart not found."
    end
  end

  def cart_params
    params.fetch(:cart, {}).permit(:user_id)
  end
end
