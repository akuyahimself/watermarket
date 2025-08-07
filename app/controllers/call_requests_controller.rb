class CallRequestsController < ApplicationController
  def create
    @call_request = CallRequest.new(call_request_params)
    logger.info "📞 Processing CallRequestsController#create as #{request.format}"

    respond_to do |format|
      if @call_request.save
        logger.info "✅ CallRequest created successfully: #{@call_request.id}"
        format.turbo_stream do
          logger.info "📡 Rendering Turbo Stream response with success message"
          render turbo_stream: [
            turbo_stream.replace(
              "phone_modal",
              partial: "shared/phone_modal",
              locals: { call_success_message: "Thank you! We'll call you back in 5 minutes." }
            ),
            turbo_stream.append(
              "phone_modal",
              content: "<div data-action='click->phone#hide' id='auto-close'></div>"
            )
          ]
        end
        format.html do
          logger.info "🔗 Redirecting to root_path with flash[:call_success]"
          redirect_to root_path, flash: { call_success: "Thank you! We'll call you back in 5 minutes." }
        end
      else
        logger.info "❌ CallRequest failed: #{@call_request.errors.full_messages}"
        format.turbo_stream do
          logger.info "📡 Rendering Turbo Stream with error"
          render turbo_stream: [
            turbo_stream.replace(
              "phone_modal",
              partial: "shared/phone_modal",
              locals: { call_request: @call_request }
            ),
            turbo_stream.append(
              "phone_modal",
              content: "<div data-action='click->phone#hide' id='auto-close'></div>"
            )
          ]
        end
        format.html do
          logger.info "📄 Rendering modal directly with errors"
          render partial: "shared/phone_modal", locals: { call_request: @call_request }, status: :unprocessable_entity
        end
      end
    end
  end

  private

  def call_request_params
    params.require(:call_request).permit(:phone_number)
  end
end
