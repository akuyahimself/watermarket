class OrdersController < ApplicationController
  include CurrentCart
  before_action :set_cart, only: %i[new create]
  before_action :ensure_cart_isnt_empty, only: %i[new create]
  before_action :set_order, only: %i[show edit update destroy ship cancel_shipping]
  before_action :ensure_admin, only: %i[edit update destroy ship cancel_shipping]
  before_action :authorize_order, only: :show

  STATUS_MAPPING = {
    "pending" => 0,
    "shipped" => 1,
    "delivered" => 2
  }.freeze

  def index
    base_orders = determine_base_orders

    @search_performed = params[:search].present?
    @confirmed_search = params[:confirmed_search] == "true"
    @filter_status = params[:filter_status]&.downcase&.strip
    @filter_performed = @filter_status.present? && STATUS_MAPPING.key?(@filter_status)
    @db_filter_status = STATUS_MAPPING[@filter_status]

    Rails.logger.debug "=== Orders Index Debug ==="
    Rails.logger.debug "Raw params: #{params.inspect}"
    Rails.logger.debug "Search: '#{params[:search]}' (performed: #{@search_performed}, confirmed: #{@confirmed_search})"
    Rails.logger.debug "Filter: '#{@filter_status}' (performed: #{@filter_performed}, db_status: #{@db_filter_status})"

    @orders = base_orders

    if @search_performed
      @orders = apply_search_filter(@orders, params[:search])
    end

    if @filter_performed && @db_filter_status
      @orders = apply_status_filter(@orders, @db_filter_status)
    end

    @orders = @orders.order(created_at: :desc)

    Rails.logger.debug "Final orders count: #{@orders.count}"
    Rails.logger.debug "========================="

    respond_to do |format|
      format.html
      format.turbo_stream do
        # only update orders IF:
        # 1 -> there are results to show, OR
        # 2 -> user confirmed search (pressed Enter) and search was performed, OR
        # 3 -> filter was performed (filters always show results/no results)
        should_update_orders = !@orders.empty? ||
                              (@search_performed && @confirmed_search) ||
                              (@filter_performed && !(@search_performed && !@confirmed_search))

        if should_update_orders
          render turbo_stream: turbo_stream.replace("orders", partial: "orders/orders_list", locals: { orders: @orders })
        else
          # don't update orders display - user is still typing and no results found
          head :ok
        end
      end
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

  def determine_base_orders
    if current_user&.admin?
      Order.all
    elsif current_user
      Order.where(user_id: current_user.id)
           .or(Order.where(email: current_user.email, user_id: nil))
    else
      Order.where(session_id: session.id.to_s)
    end
  end

  def apply_search_filter(orders, search_term)
    return orders if search_term.blank?

    search_term = search_term.strip

    # Check if search term is a date pattern (dd.mm or dd.mm.yyyy)
    if search_term =~ /^\d{1,2}\.\d{1,2}(?:\.\d{4})?$/
      apply_date_search(orders, search_term)
    else
      # Search by email
      orders.where("email LIKE ?", "%#{search_term}%")
    end
  end

  def apply_date_search(orders, date_string)
    begin
      parts = date_string.split(".").map(&:to_i)
      day = parts[0]
      month = parts[1]
      year = parts[2] || Time.current.year

      # Validate date components
      if month < 1 || month > 12 || day < 1 || day > 31
        Rails.logger.warn "Invalid date components: #{date_string}"
        return orders.none
      end

      search_date = Date.new(year, month, day)
      date_range = search_date.beginning_of_day..search_date.end_of_day

      Rails.logger.debug "Searching for orders created on: #{search_date} (#{date_range})"
      orders.where(created_at: date_range)

    rescue ArgumentError => e
      Rails.logger.warn "Invalid date format '#{date_string}': #{e.message}"
      # If date parsing fails, treat as email search
      orders.where("email LIKE ?", "%#{date_string}%")
    end
  end

  def apply_status_filter(orders, status_value)
    Rails.logger.debug "Applying status filter: #{status_value}"
    orders.where(status: status_value)
  end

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
