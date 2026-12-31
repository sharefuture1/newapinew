package middleware

import (
	"strings"

	"github.com/gin-gonic/gin"
)

func Cache() func(c *gin.Context) {
	return func(c *gin.Context) {
		path := c.Request.URL.Path
		switch {
		case path == "/" || path == "/index.html":
			// HTML entry points must not outlive a deployment that replaces the chunks they reference.
			c.Header("Cache-Control", "no-store")
		case strings.HasPrefix(path, "/static/"):
			// Content-hashed build assets (index.<hash>.js, etc.).
			c.Header("Cache-Control", "public, max-age=31536000, immutable")
		default:
			c.Header("Cache-Control", "max-age=604800") // one week (logo, favicon, ...)
		}
		c.Header("Cache-Version", "b688f2fb5be447c25e5aa3bd063087a83db32a288bf6a4f35f2d8db310e40b14")
		c.Next()
	}
}
