class OrdersController < ApplicationController
  include CurrentCart
  before_action :set_cart, only: %i[new create]
  before_action :ensure_cart_isnt_empty, only: %i[new create]
  before_action :set_order, only: %i[show edit update destroy ship cancel_shipping]
  before_action :ensure_admin, only: %i[edit update destroy ship cancel_shipping]
  before_action :authorize_order, only: :show

  def index
    if current_user&.admin?
      base_orders = Order.all
    elsif current_user
      base_orders = Order.where(user_id: current_user.id)
                         .or(Order.where(email: current_user.email, user_id: nil))
    else
      base_orders = Order.where(session_id: session.id.to_s)
    end

    # Track search and filter states
    @search_performed = params[:search].present?
    @confirmed_search = params[:confirmed_search] == "true"
    @filter_status = params[:filter_status]
    @filter_performed = @filter_status.present?

    @orders = base_orders

    # Apply status filter first if present
    if @filter_performed
      @orders = @orders.where(status: @filter_status)
    end

    # Apply search filter
    if @search_performed
      search_term = params[:search].strip

      if search_term =~ /^\d{2}\.\d{2}(?:\.\d{4})?$/
        begin
          day, month, year = search_term.split(".").map(&:to_i)
          year ||= Time.current.year
          search_date = Date.new(year, month, day)
          @orders = @orders.where(created_at: search_date.beginning_of_day..search_date.end_of_day)
        rescue ArgumentError
          @orders = @orders.where("email LIKE ?", "%#{search_term}%")
        end
      else
        @orders = @orders.where("email LIKE ?", "%#{search_term}%")
      end

      # If no results and search not confirmed, revert to previous state
      if @orders.empty? && !@confirmed_search
        @orders = @filter_performed ? base_orders.where(status: @filter_status) : base_orders
      end
    end

    @orders = @orders.order(created_at: :desc)

    respond_to do |format|
      format.html
      format.turbo_stream
    end
  end

  def show
  end

  def new
    @order = Order.new
    @order.name = current_user&.name
    @order.email = current_user&.email
  end

  def edit
  end

  def success
    @order = Order.find_by(id: session[:last_order_id])
  end

  def create
    @order = Order.new(order_params)
    @order.user = current_user if current_user
    @order.session_id = session.id.to_s unless current_user
    @order.line_items = @cart.line_items

    respond_to do |format|
      if @order.save
        @order.line_items.update_all(cart_id: nil)
        Cart.destroy(@cart.id)
        session[:last_order_id] = @order.id
        session.delete(:cart_id)
        OrderMailer.received(@order).deliver_later
        ChargeOrderJob.perform_later(@order, pay_type_params)
        format.html { redirect_to success_orders_path, notice: "Order was successfully created." }
        format.turbo_stream { redirect_to success_orders_path, notice: "Order was successfully created." }
        format.json { render :show, status: :created, location: @order }
      else
        format.html { render :new, status: :unprocessable_entity }
        format.turbo_stream { render :new, status: :unprocessable_entity }
        format.json { render json: @order.errors, status: :unprocessable_entity }
      end
    end
  end

  def update
    respond_to do |format|
      if @order.update(order_params)
        format.html { redirect_to @order, notice: "Order was successfully updated." }
        format.json { render :show, status: :ok, location: @order }
      else
        format.html { render :edit, status: :unprocessable_entity }
        format.json { render json: @order.errors, status: :unprocessable_entity }
      end
    end
  end

  def destroy
    @order.destroy!
    respond_to do |format|
      format.html { redirect_to orders_path, status: :see_other, notice: "Order was successfully destroyed." }
      format.json { head :no_content }
    end
  end

  def ship
    respond_to do |format|
      if @order.update(status: "shipped", tracking_number: "TRACK#{rand(1000..9999)}")
        OrderMailer.shipped(@order).deliver_later
        format.html { redirect_to @order, notice: "Order was successfully shipped." }
        format.json { render :show, status: :ok, location: @order }
      else
        format.html { redirect_to @order, alert: "Failed to ship order." }
        format.json { render json: @order.errors, status: :unprocessable_entity }
      end
    end
  end

  def cancel_shipping
    respond_to do |format|
      if @order.update(status: "pending", tracking_number: nil)
        format.html { redirect_to @order, notice: "Shipping was successfully cancelled." }
        format.json { render :show, status: :ok, location: @order }
      else
        format.html { redirect_to @order, alert: "Failed to cancel shipping." }
        format.json { render json: @order.errors, status: :unprocessable_entity }
      end
    end
  end

  private

  def set_order
    @order = Order.find(params.require(:id))
  end

  def order_params
    params.require(:order).permit(:name, :address, :email, :pay_type, pay_type_params: [ :routing_number, :account_number ])
  end

  def pay_type_params
    params[:order]&.fetch(:pay_type_params, {})&.permit(:routing_number, :account_number) || {}
  end

  def ensure_cart_isnt_empty
    if @cart.line_items.empty?
      redirect_to root_path, alert: "Your cart is empty."
    end
  end

  def authorize_order
    return if current_user&.admin?
    if current_user
      unless @order.user_id == current_user.id || @order.email == current_user.email
        redirect_to root_path, alert: "You are not authorized to view this order."
      end
    else
      unless @order.session_id == session.id.to_s
        redirect_to root_path, alert: "You are not authorized to view this order."
      end
    end
  end
end
