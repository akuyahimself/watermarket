require "test_helper"

class SupportConversationsControllerTest < ActionDispatch::IntegrationTest
  test "should get index" do
    get support_conversations_index_url
    assert_response :success
  end

  test "should get show" do
    get support_conversations_show_url
    assert_response :success
  end
end
