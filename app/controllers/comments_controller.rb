class CommentsController < ApplicationController
  before_action :authenticate_user!
  before_action :set_product
  before_action :set_comment, only: [ :destroy ]
  before_action :authorize_user!, only: [ :destroy ]

  def create
    @comment = @product.comments.build(comment_params)
    @comment.user = current_user

    respond_to do |format|
      if @comment.save
        format.html { redirect_to @product, notice: "Comment added successfully." }
        format.turbo_stream
      else
        format.html do
          flash.now[:alert] = "Failed to add comment: #{@comment.errors.full_messages.join(', ')}"
          render "products/show", status: :unprocessable_entity
        end
        format.turbo_stream do
          flash.now[:alert] = "Failed to add comment: #{@comment.errors.full_messages.join(', ')}"
          render turbo_stream: turbo_stream.replace("comments", partial: "products/comments", locals: { product: @product, comments: @product.comments.order(created_at: :desc), comment: @comment })
        end
      end
    end
  end

  def destroy
    @comment.destroy
    respond_to do |format|
      format.html { redirect_to @product, notice: "Comment deleted successfully." }
      format.turbo_stream
    end
  end

  private

  def set_product
    @product = Product.find(params[:product_id])
  end

  def set_comment
    @comment = @product.comments.find(params[:id])
  end

  def authorize_user!
    unless @comment.user == current_user
      redirect_to @product, alert: "You can only delete your own comments."
    end
  end

  def comment_params
    params.require(:comment).permit(:text, :rating)
  end
end
