# app/controllers/support_messages_controller.rb
class SupportMessagesController < ApplicationController
  before_action :authenticate_user!
  before_action :set_conversation

  def create
    @message = @conversation.support_messages.build(message_params)
    @message.user = current_user
    @message.is_from_admin = current_user.admin?

    if current_user.admin?
      @message.read_by_admin = true
      @message.read_by_user = false
    else
      @message.read_by_admin = false
      @message.read_by_user = true
    end

    if @message.save
      respond_to do |format|
        format.turbo_stream
        format.html { redirect_back(fallback_location: support_conversations_path) }
      end
    else
      respond_to do |format|
        format.turbo_stream { render turbo_stream: turbo_stream.replace("message_form", partial: "support_messages/form", locals: { message: @message, conversation: @conversation }) }
        format.html { redirect_back(fallback_location: support_conversations_path, alert: "Message could not be sent") }
      end
    end
  end

  private

  def set_conversation
    @conversation = SupportConversation.find(params[:support_conversation_id])

    unless current_user.admin? || @conversation.user == current_user
      redirect_to root_path, alert: "Access denied"
    end
  end

  def message_params
    params.require(:support_message).permit(:content)
  end
end
