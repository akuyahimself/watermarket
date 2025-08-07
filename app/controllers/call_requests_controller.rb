class CallRequestsController < ApplicationController
  def create
    @call_request = CallRequest.new(call_request_params)

    respond_to do |format|
      if @call_request.save
        logger.info "✅ CallRequest created, broadcasting to call_requests_admin"
        format.turbo_stream do
          render turbo_stream: [
            turbo_stream.replace(
              "phone_modal",
              partial: "shared/phone_modal",
              locals: { notice: "Thank you! We'll call you back in 5 minutes." }
            ),
            turbo_stream.append(
              "phone_modal",
              content: "<div data-action='click->phone#hide' id='auto-close'></div>"
            )
          ]
        end
        format.html { redirect_to root_path, notice: "Thank you! We'll call you back in 5 minutes." }
      else
        logger.info "❌ CallRequest failed to save: #{@call_request.errors.full_messages}"
        format.turbo_stream do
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
