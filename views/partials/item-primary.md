{% if data.armor %} - **{{'Item.ArmorRating'|l}}:** {{data.armor}}{% endif %}
{% if data.grip %} - **{{'Item.Grip'|l}}:** {{data.grip|map: 'ItemGrip'}}{% endif %}
{% if data.str %} - **{{'Item.STR'|l}}:** {{data.str}}{% endif %}
{% if data.range %} - **{{'Common.Range'|l}}:** {{data.range}}{% endif %}
{% if data.damage %} - **{{'Common.Damage'|l}}:** {{data.damage}}{% endif %}
{% if data.durability %} - **{{'Item.Durability'|l}}:** {{data.durability}}{% endif %}
{% if data.cost %}- **{{'Item.Cost'|l}}:** {{data.cost}}{% endif %}
{% if data.supply %}- **{{'Item.Supply'|l}}:** {{data.supply|map: 'Supply'}}{% endif %}
{% if data.weight and data.weight != 1 %}- **{{'Item.Weight'|l}}:** {{data.weight}}{% endif %}
{% if data.features %}- **{{'Item.Features'|l}}:** {{data.features|map: 'WeaponFeature'}}{% endif %}
{% if data.boons %}- **{{'Item.Boons'|l}}:** {{data.boons|map: 'Skill'}}{% endif %}
{% if data.banes %}- **{{'Item.Banes'|l}}:** {{data.banes|map: 'Skill'}}{% endif %}
