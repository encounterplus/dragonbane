{% if data.rank %} - **{{'Spell.Rank'|l}}:** {{data.rank}}{% endif %}
{% if data.prerequisite %}- **{{'Spell.Prerequisite'|l}}:** {{data.prerequisite}}{% endif %}
{% if data.requirement %}- **{{'Spell.Requirement'|l}}:** {{data.requirement|map: 'SpellRequirement', join: ', '}}{% endif %}
{% if data.castingTime %}- **{{'Spell.CastingTime'|l}}:** {{data.castingTime|map: 'SpellCastingTime'}}{% endif %}
{% if data.range or data.rangeType %}- **{{'Spell.Range'|l}}:** {% include "spell-range.md" data %} {{data.areaEffect|map: 'AreaOfEffect'|lowercase|brackets}}{% endif %}
{% if data.duration %}- **{{'Spell.Duration'|l}}:** {{data.duration|map: 'SpellDuration'}}{% endif %}