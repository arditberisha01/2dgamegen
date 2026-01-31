extends CharacterBody2D

const SPEED := 280.0
const JUMP_VELOCITY := -460.0
const GRAVITY := 1200.0

func _physics_process(delta: float) -> void:
	# Basic 2D platformer motion (intentionally minimal for boilerplate).
	if not is_on_floor():
		velocity.y += GRAVITY * delta

	var dir := Input.get_axis("ui_left", "ui_right")
	velocity.x = dir * SPEED

	if Input.is_action_just_pressed("ui_accept") and is_on_floor():
		velocity.y = JUMP_VELOCITY

	move_and_slide()
