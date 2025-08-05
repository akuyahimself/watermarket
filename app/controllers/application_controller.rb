class ApplicationController < ActionController::Base
  # Only allow modern browsers supporting webp images, web push, badges, import maps, CSS nesting, and CSS :has.
  allow_browser versions: :modern

  before_action :configure_permitted_parameters, if: :devise_controller?
  before_action :store_user_id_in_cookies, if: :user_signed_in?

  protected

  def configure_permitted_parameters
    devise_parameter_sanitizer.permit(:sign_up, keys: [ :name ])
    devise_parameter_sanitizer.permit(:account_update, keys: [ :name, :address, :phone_number ])
  end

  def ensure_admin
    unless current_user&.admin?
      redirect_to root_path, alert: "You are not authorized to do this"
    end
  end

  private

  def store_user_id_in_cookies
    cookies.encrypted[:user_id] = current_user.id
  end
end
