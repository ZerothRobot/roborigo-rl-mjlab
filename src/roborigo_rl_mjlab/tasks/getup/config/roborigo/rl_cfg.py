"""PPO runner for the Roborigo no-AMP get-up task.

超参沿用原 ``getup_progress`` 变体（产出 SOTA 检查点的那一支）：网络 512-256-128
ELU、自适应 KL、5000 次迭代。原变体里那个带日期的 ``run_name`` 标签未保留。
"""
from mjlab.rl import RslRlModelCfg, RslRlOnPolicyRunnerCfg, RslRlPpoAlgorithmCfg


def roborigo_getup_ppo_runner_cfg() -> RslRlOnPolicyRunnerCfg:
  return RslRlOnPolicyRunnerCfg(
    actor=RslRlModelCfg(
      hidden_dims=(512, 256, 128), activation="elu", obs_normalization=True,
      distribution_cfg={"class_name": "GaussianDistribution", "init_std": 1.0, "std_type": "scalar"},
    ),
    critic=RslRlModelCfg(hidden_dims=(512, 256, 128), activation="elu", obs_normalization=True),
    algorithm=RslRlPpoAlgorithmCfg(
      value_loss_coef=1.0, use_clipped_value_loss=True, clip_param=0.2,
      entropy_coef=0.01, num_learning_epochs=5, num_mini_batches=4,
      learning_rate=1.0e-3, schedule="adaptive", gamma=0.99, lam=0.95,
      desired_kl=0.01, max_grad_norm=1.0,
    ),
    experiment_name="roborigo_getup", logger="tensorboard",
    upload_model=False, save_interval=500, num_steps_per_env=24,
    max_iterations=5000,
  )
