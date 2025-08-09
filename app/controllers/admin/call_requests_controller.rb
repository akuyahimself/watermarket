# app/controllers/admin/call_requests_controller.rb
class Admin::CallRequestsController < ApplicationController
  before_action :ensure_admin
  before_action :set_call_request, only: [ :mark_as_done ]

  def index
    @pending_requests = CallRequest.pending.recent
    @done_requests = CallRequest.done.recent.limit(5) # limit for display
    @total_done_requests = CallRequest.done.count # total count for display
  end

  def mark_as_done
    @call_request.update(status: :done)

    respond_to do |format|
      format.turbo_stream
      format.html { redirect_to admin_call_requests_path, notice: "Call request marked as done." }
    end
  end

  private

  def set_call_request
    @call_request = CallRequest.find(params[:id])
  end
end
