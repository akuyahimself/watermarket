class SupportConversationsController < ApplicationController
  before_action :authenticate_user!
  before_action :set_conversation, only: [ :show, :clear ]
  before_action :ensure_admin, only: [ :clear ]

  def index
    if current_user.admin?
      @conversations = SupportConversation.with_messages
                                         .active
                                         .recent
                                         .includes(:user, :support_messages)

      if params[:search].present?
        @conversations = @conversations.joins(:user)
                                     .where("users.name LIKE ?", "%#{params[:search]}%")
      end

      @current_conversation = @conversations.first
      @messages = @current_conversation&.support_messages&.recent || []
      @message = SupportMessage.new

      @current_conversation&.mark_read_by_admin!

      respond_to do |format|
        format.html
        format.turbo_stream
      end
    else
      conversation = current_user.support_conversation || current_user.create_support_conversation!
      redirect_to support_conversation_path(conversation)
    end
  end

  def show
    if current_user.admin?
      @conversations = SupportConversation.with_messages.active.recent.includes(:user)
      @current_conversation = @conversation
      @messages = @conversation.support_messages.recent
      @message = SupportMessage.new
      @conversation.mark_read_by_admin!
    else
      redirect_to root_path, alert: "Access denied" unless @conversation.user == current_user

      @current_conversation = @conversation
      @messages = @conversation.support_messages.recent
      @message = SupportMessage.new
      @conversation.mark_read_by_user!
    end
  end

  def clear
    @conversation.support_messages.destroy_all
    @conversation.update!(last_message_at: nil, admin_unread_count: 0, user_unread_count: 0)

    ActionCable.server.broadcast(
      "support_conversation_#{@conversation.id}",
      {
        type: "clear_chat",
        conversation_id: @conversation.id
      }
    )

    respond_to do |format|
      format.html { redirect_to support_conversations_path, notice: "Chat cleared successfully" }
      format.turbo_stream { redirect_to support_conversations_path, notice: "Chat cleared successfully" }
    end
  end

  private

  def set_conversation
    if current_user.admin?
      @conversation = SupportConversation.find(params[:id])
    else
      @conversation = current_user.support_conversation ||
                     current_user.create_support_conversation!
    end
  end

  def ensure_admin
    redirect_to root_path, alert: "Access denied" unless current_user.admin?
  end
end
