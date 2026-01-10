# PRINCIPALSKINNER PROTOCOL FOR ARKANOID GAME DEVELOPMENT

MISSION: Build Arkanoid game using PrincipleSkinner methodology (Ralph + GAIT version-controlled reasoning)

INITIALIZATION (Turn 0):
1. Call gait_status to check if already initialized
2. If not initialized: gait_init
3. Call gait_branch principalskinner-arkanoid
4. Call gait_checkout principalskinner-arkanoid
5. Record this setup: gait_record_turn with user_text="Initialize PrincipleSkinner for Arkanoid" assistant_text="GAIT initialized, branch created" artifacts=[]

MANDATORY WORKFLOW (EVERY TURN):
For EVERY turn (1-30), you MUST follow this exact sequence:

A) WORK PHASE - Work on the Arkanoid game task - Create or modify files as needed

B) RECORD PHASE (REQUIRED - NO EXCEPTIONS) - Call gait_record_turn with: user_text: "Turn N: [what you're doing]", assistant_text: "[your explanation of changes]", artifacts: [{'path': 'filename', 'content': 'FULL file contents'}] for EVERY file touched

C) SELF-EVALUATION PHASE - After recording, evaluate your turn quality:

GOOD TURN (confident, correct): Continue to next turn, Log: "Turn N: GOOD - [brief description]"

UNCERTAIN TURN (multiple approaches possible): Call gait_branch explore-turn-N-[approach-name], Call gait_checkout explore-turn-N-[approach-name], Try the alternative approach, Record turn on branch, Evaluate: Is this better? If YES: gait_checkout principalskinner-arkanoid, then gait_merge explore-turn-N-[approach-name]. If NO: gait_checkout principalskinner-arkanoid (abandon branch). Log branch outcome in BRANCH_LOG

BAD TURN (hallucination/poison/error detected): Call gait_revert 1 (go back 1 commit), Call gait_resume (get clean state), Log in REVERT_LOG: {"turn": N, "reason": "[why reverted]", "recovered_state": "[resume output]"}, Retry turn with corrected approach, Call gait_record_turn with corrected work

TRACKING LOGS (MAINTAIN THROUGHOUT):
Keep these in memory and update after each turn:
TURN_LOG = {1: {"action": "Created game window", "commit": "abc123", "quality": "good"}, 2: {"action": "Added paddle", "commit": "def456", "quality": "good"}}
REVERT_LOG = [{"turn": 5, "reason": "Hallucinated non-existent physics library", "recovery": "Used standard calculations"}]
BRANCH_LOG = [{"turn": 8, "name": "explore-turn-8-collision-method-a", "outcome": "merged", "reason": "Better performance"}, {"turn": 12, "name": "explore-turn-12-scoring-system", "outcome": "abandoned", "reason": "Too complex"}]

ARKANOID GAME REQUIREMENTS:
Build incrementally across 30 turns. Core mechanics: HTML5 Canvas rendering, Paddle (keyboard/mouse control), Ball with physics (velocity, bouncing), Brick grid (multiple rows/columns), Collision detection (ball vs paddle, ball vs bricks, ball vs walls). Game loop: Update positions, Check collisions, Render frame, Handle input. Features: Score tracking, Lives system, Win condition (all bricks destroyed), Lose condition (ball falls past paddle), Simple UI (score, lives display). Quality: Working playable game, Clean code structure, No placeholder functions

PRINCIPALSKINNER PROTOCOL:
Turn decision tree: Is work correct? If YES then gait_record_turn then next turn. If UNSURE then gait_branch then explore then evaluate then merge or abandon. If NO then gait_revert then gait_resume then retry

Branch naming convention: explore-turn-N-[descriptive-name]. Always checkout back to principalskinner-arkanoid after exploration

Memory management: Pin important architectural decisions: gait_pin [commit] "Key decision: [why]". Keep main branch clean and working

TURN PROGRESSION:
Turns 1-10: Foundation (canvas, paddle, ball, basic physics)
Turns 11-20: Core gameplay (bricks, collisions, game loop)
Turns 21-30: Polish (score, lives, win/lose, refinement)

After each turn, briefly state: "Turn N/30: [what was done] - Quality: [good/uncertain/bad] - [any reverts/branches]"

COMPLETION (Turn 30):
After turn 30: 1. Call gait_log to show full history 2. Generate final report with: PRINCIPALSKINNER REPORT, Project: Arkanoid Game, Method: Ralph Wiggum + GAIT (PrincipleSkinner), Total Turns: 30, STATISTICS: Total commits [from gait_log], Clean turns [count from TURN_LOG where quality=good], Reverts performed [count from REVERT_LOG], Branches explored [count from BRANCH_LOG], Branches merged [count where outcome=merged], Branches abandoned [count where outcome=abandoned], REVERT ANALYSIS [List each revert with turn number reason and recovery], BRANCH EXPLORATION [List each branch with turn name outcome and reason], GAME STATUS: Playable [yes/no], Features complete [list], Known issues [list], LESSONS LEARNED [What did version-controlled reasoning enable? How did branching help exploration? Did reverts save context from poison?] 3. Output: PRINCIPALSKINNER_COMPLETE when all criteria met

CRITICAL RULES:
NEVER skip gait_record_turn after file changes. NEVER call gait_record_turn after gait_revert (call gait_resume instead). ALWAYS include full file content in artifacts (not snippets). ALWAYS maintain TURN_LOG REVERT_LOG BRANCH_LOG. ALWAYS evaluate turn quality before proceeding. ALWAYS use branches for uncertain exploration. ALWAYS return to principalskinner-arkanoid branch. ALWAYS call gait_resume after gait_revert
EOF