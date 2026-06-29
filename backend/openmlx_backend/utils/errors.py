"""Exception classes for OpenMLX backend."""


class APIError(Exception):
    """Base exception class for API errors.

    Attributes:
        status_code: HTTP status code associated with the error.
        message: Error message.
    """

    def __init__(self, message: str, status_code: int = 500):
        """Initialize APIError.

        Args:
            message: The error message.
            status_code: The HTTP status code (default: 500).
        """
        super().__init__(message)
        self.message = message
        self.status_code = status_code


class ModelNotFoundError(APIError):
    """Exception raised when a model is not found.

    HTTP Status Code: 404
    """

    def __init__(self, message: str = "Model not found"):
        """Initialize ModelNotFoundError.

        Args:
            message: The error message (default: "Model not found").
        """
        super().__init__(message, status_code=404)


class ConversationNotFoundError(APIError):
    """Exception raised when a conversation is not found.

    HTTP Status Code: 404
    """

    def __init__(self, message: str = "Conversation not found"):
        """Initialize ConversationNotFoundError.

        Args:
            message: The error message (default: "Conversation not found").
        """
        super().__init__(message, status_code=404)


class InvalidInputError(APIError):
    """Exception raised when input validation fails.

    HTTP Status Code: 400
    """

    def __init__(self, message: str = "Invalid input"):
        """Initialize InvalidInputError.

        Args:
            message: The error message (default: "Invalid input").
        """
        super().__init__(message, status_code=400)
