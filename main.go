//go:build wasip1

package main

import (
	"context"

	pluginproto "github.com/gameap/gameap/pkg/plugin/proto"
	"github.com/gameap/gameap/pkg/plugin/sdk"
)

// Overridden at build time by the Makefile from the root VERSION and
// PLUGIN_ID files (-ldflags "-X main.version=... -X main.pluginID=...").
var (
	version  = "1.0.0"
	pluginID = "d5fnhgognq5ek"
)

func main() {}

func init() {
	pluginproto.RegisterPluginService(&EditorPlugin{})
}

// EditorPlugin has no host capabilities on purpose: the editor runs in the
// panel's browser context and saves through the panel's own file-manager
// endpoint, with the user's session and permissions. The plugin only ships
// its frontend bundle and a fileEditors registration.
type EditorPlugin struct {
	sdk.EmptyPluginService
}

func (p *EditorPlugin) GetInfo(
	_ context.Context,
	_ *pluginproto.GetInfoRequest,
) (*pluginproto.PluginInfo, error) {
	return &pluginproto.PluginInfo{
		Id:          pluginID,
		Name:        "Code Editor",
		Version:     version,
		Description: "CodeMirror editor for the file manager: syntax highlighting, indentation, search and line-ending preservation for JSON, YAML, TOML and other config files. Registers fileEditors entries and saves through the panel's file manager.",
		Author:      "neyzerth",
		ApiVersion:  "1",
	}, nil
}
