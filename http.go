//go:build wasip1

package main

import (
	"context"
	"net/http"

	pluginproto "github.com/gameap/gameap/pkg/plugin/proto"
)

// GetHTTPRoutes publishes /editor-module, the CodeMirror module the editor
// component fetches the first time a file is opened. The path has no file
// extension on purpose: the panel's route validator only accepts letters,
// digits, '_', '-' and {params} (a dot is rejected as an invalid character).
// It is read-only and only needs a logged-in session (any user who can open
// the file manager), not admin: the module itself grants nothing, the file
// save still goes through the panel's file-manager endpoint with the user's
// own permissions.
func (p *EditorPlugin) GetHTTPRoutes(
	_ context.Context,
	_ *pluginproto.GetHTTPRoutesRequest,
) (*pluginproto.GetHTTPRoutesResponse, error) {
	return &pluginproto.GetHTTPRoutesResponse{
		Routes: []*pluginproto.HTTPRoute{
			{
				Path:         "/editor-module",
				Methods:      []string{http.MethodGet},
				RequiresAuth: true,
				AdminOnly:    false,
				Description:  "CodeMirror editor module loaded on demand by the file editor",
			},
		},
	}, nil
}

func (p *EditorPlugin) HandleHTTPRequest(
	_ context.Context,
	req *pluginproto.HTTPRequest,
) (*pluginproto.HTTPResponse, error) {
	if req.Path == "/editor-module" && req.Method == http.MethodGet {
		return &pluginproto.HTTPResponse{
			StatusCode: int32(http.StatusOK),
			Headers: map[string]string{
				"Content-Type":  "application/javascript; charset=utf-8",
				"Cache-Control": "private, max-age=3600",
			},
			Body: editorModule,
		}, nil
	}

	return &pluginproto.HTTPResponse{
		StatusCode: int32(http.StatusNotFound),
		Headers:    map[string]string{"Content-Type": "application/json"},
		Body:       []byte(`{"error":"not found"}`),
	}, nil
}
