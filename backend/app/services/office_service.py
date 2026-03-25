"""
智能办公数据服务
工作台、任务管理、数据管理、通知中心、系统日志
"""
import random
from datetime import datetime, timedelta

USERS = ["张伟", "李明", "王芳", "赵刚", "刘洋", "陈静", "杨磊", "周华", "吴婷", "孙鹏"]
MODULES = ["数字交通", "碳污表征", "环境评估", "智慧场景", "线索推送"]
TASK_STATUSES = ["待分配", "进行中", "待审核", "已完成"]
PRIORITIES = ["紧急", "高", "中", "低"]
DATA_TABLES = ["车辆信息表", "排放数据表", "活动水平表", "企业信息表", "线索记录表", "区域表"]

def _noise(base, pct=0.08):
    return base * (1 + random.uniform(-pct, pct))

def get_workbench(user="张伟"):
    pending_clues = random.randint(3, 12)
    pending_approvals = random.randint(0, 5)
    pending_tasks = random.randint(2, 8)
    due_milestones = random.randint(0, 3)
    activities = []
    for i in range(15):
        t = datetime.now() - timedelta(hours=random.randint(1, 72))
        user_name = random.choice(USERS)
        actions = [f"提交了{random.choice(MODULES)}分析报告", f"处理了线索CLU-{random.randint(1000,9999)}", f"完成了数据导出申请审批",
                   f"更新了{random.choice(DATA_TABLES)}数据", f"创建了新任务", f"评论了任务「{random.choice(MODULES)}数据分析」"]
        activities.append({"time": t.strftime("%Y-%m-%d %H:%M"), "user": user_name, "action": random.choice(actions)})
    activities.sort(key=lambda x: x["time"], reverse=True)
    return {
        "user": user,
        "pending": {"clues": pending_clues, "approvals": pending_approvals, "tasks": pending_tasks, "milestones": due_milestones},
        "activities": activities[:10],
    }

def get_task_list(status=None):
    tasks = []
    titles = [
        "完成2024Q3长三角柴油车排放清单", "上海地区国三车淘汰效果评估", "更新非道路机械排放因子数据库",
        "编制2024年度移动源排放报告", "船舶排放监测数据清洗", "碳污协同分析模型优化",
        "线索推送规则调优", "新能源车渗透率预测模型", "DPF检测数据质量审核",
        "环境评估情景模拟器功能测试", "京津冀地区数据对接", "重点企业排放画像报告",
    ]
    for i, title in enumerate(titles):
        stat = random.choice(TASK_STATUSES)
        prio = random.choices(PRIORITIES, weights=[10, 25, 40, 25])[0]
        due = datetime.now() + timedelta(days=random.randint(-5, 30))
        tasks.append({
            "id": i + 1, "title": title, "assignee": random.choice(USERS),
            "priority": prio, "status": stat, "module": random.choice(MODULES),
            "due_date": due.strftime("%Y-%m-%d"), "overdue": due < datetime.now() and stat != "已完成",
            "comments": random.randint(0, 8), "created_at": (datetime.now() - timedelta(days=random.randint(5, 60))).strftime("%Y-%m-%d"),
        })
    if status:
        tasks = [t for t in tasks if t["status"] == status]
    return {"tasks": tasks, "total": len(tasks), "by_status": {s: len([t for t in tasks if t["status"] == s]) for s in TASK_STATUSES}}

def get_data_management():
    data_overview = [
        {"name": "车辆数据", "count": random.randint(850000, 1200000), "updated": (datetime.now() - timedelta(hours=random.randint(1, 48))).strftime("%Y-%m-%d %H:%M")},
        {"name": "排放数据", "count": random.randint(5000000, 8000000), "updated": (datetime.now() - timedelta(hours=random.randint(1, 24))).strftime("%Y-%m-%d %H:%M")},
        {"name": "活动数据", "count": random.randint(12000000, 20000000), "updated": (datetime.now() - timedelta(hours=random.randint(1, 12))).strftime("%Y-%m-%d %H:%M")},
    ]
    completeness = round(random.uniform(92, 98), 1)
    import_logs = []
    for i in range(10):
        t = datetime.now() - timedelta(days=i, hours=random.randint(0, 12))
        table = random.choice(DATA_TABLES)
        count = random.randint(1000, 50000)
        ok = random.random() > 0.1
        import_logs.append({"time": t.strftime("%Y-%m-%d %H:%M"), "operator": random.choice(USERS),
                            "table": table, "count": count, "status": "成功" if ok else "部分失败", "note": "" if ok else f"有{random.randint(10,200)}条异常"})
    quality_issues = [
        {"table": "车辆信息表", "issue": "VIN码缺失", "count": random.randint(10, 80)},
        {"table": "排放数据表", "issue": "NOx浓度异常值", "count": random.randint(5, 40)},
        {"table": "活动水平表", "issue": "里程为负数", "count": random.randint(2, 20)},
        {"table": "企业信息表", "issue": "行业类型为空", "count": random.randint(3, 15)},
    ]
    return {"overview": data_overview, "completeness": completeness, "import_logs": import_logs, "quality_issues": quality_issues}

def get_notifications():
    types = {"system": "系统通知", "clue": "线索通知", "task": "任务通知", "approval": "审批通知"}
    notifications = []
    messages = {
        "system": ["数据更新完成：排放数据表新增52,000条记录", "系统将于今晚22:00进行维护升级", "2024Q3环境评估报告已自动生成", "服务器存储空间使用率达85%"],
        "clue": ["新增12条高危线索待分配", "线索CLU-20250310-0023处理超时提醒", "本周线索命中率提升至72%", "SCR拆除检测规则触发频率上升"],
        "task": ["任务「编制年度报告」已分配给您", "任务「数据清洗」截止日期还剩2天", "赵刚评论了您的任务「模型优化」", "任务「排放清单」已完成审核"],
        "approval": ["张伟提交了数据导出申请待审批", "环境评估报告已通过最终审批", "新用户注册申请：李华（苏州环保局）", "角色变更申请：王芳→区域管理员"],
    }
    for cat, cat_name in types.items():
        for msg in messages[cat]:
            t = datetime.now() - timedelta(hours=random.randint(1, 168))
            notifications.append({"id": random.randint(1000, 9999), "category": cat, "category_name": cat_name,
                                  "message": msg, "time": t.strftime("%Y-%m-%d %H:%M"),
                                  "read": random.random() > 0.4, "pinned": random.random() > 0.85})
    notifications.sort(key=lambda x: x["time"], reverse=True)
    return {"notifications": notifications, "unread_count": sum(1 for n in notifications if not n["read"])}

def get_system_logs(page=1, page_size=20):
    actions = ["登录系统", "查看数字交通模块", "导出排放数据", "修改预警规则", "处理线索", "生成评估报告",
               "查看碳污表征", "登出系统", "创建任务", "审批数据导出"]
    logs = []
    for i in range(100):
        t = datetime.now() - timedelta(hours=i * 2 + random.randint(0, 3))
        logs.append({"id": 1000 + i, "time": t.strftime("%Y-%m-%d %H:%M:%S"), "user": random.choice(USERS),
                     "action": random.choice(actions), "ip": f"10.{random.randint(0,255)}.{random.randint(0,255)}.{random.randint(1,254)}",
                     "detail": ""})
    start = (page - 1) * page_size
    return {"logs": logs[start:start + page_size], "total": len(logs), "page": page}
