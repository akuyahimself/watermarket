require "test_helper"

class SupportMessagesControllerTest < ActionDispatch::IntegrationTest
  test "should get create" do
    get support_messages_create_url
    assert_response :success
  end
end
