extends Node2D

@onready var player: CharacterBody2D = $"World/Player"

func _process(_delta: float) -> void:
	if Input.is_action_just_pressed("ui_cancel") or Input.is_key_pressed(KEY_R):
		get_tree().reload_current_scene()
