// GameBuddy by Kazumayus. Oyunun hicbir dosyasini degistirmez, yalnizca bir komut ekler.
// flags: 1 can, 2 stamina, 4 zehir, 8 buyu, 16 adrenalin. GameBuddy saniyede birkac kez cagirir.
exec function gbtick( flags : int )
{
	var w : W3PlayerWitcher;
	var s : string;

	if( !thePlayer )
	{
		LogChannel( 'GB', "GB|menu|" );
		return;
	}

	if( ( flags & 1 ) != 0 )
	{
		thePlayer.SetImmortalityMode( AIM_Immortal, AIC_Cheat, true );
		if( thePlayer.IsAlive() )
			thePlayer.ForceSetStat( BCS_Vitality, thePlayer.GetStatMax( BCS_Vitality ) );
	}
	else
	{
		thePlayer.SetImmortalityMode( AIM_None, AIC_Cheat, true );
	}

	// buyu: yalnizca isaret yaparken dayaniklilik harcanmaz
	if( ( flags & 2 ) != 0 || ( ( flags & 8 ) != 0 && thePlayer.IsCastingSign() ) )
	{
		FactsSet( "debug_fact_stamina_boy", 1, 5 );
		thePlayer.ForceSetStat( BCS_Stamina, thePlayer.GetStatMax( BCS_Stamina ) );
	}
	else
	{
		FactsRemove( "debug_fact_stamina_boy" );
	}

	if( ( flags & 16 ) != 0 )
		thePlayer.ForceSetStat( BCS_Focus, thePlayer.GetStatMax( BCS_Focus ) );

	w = GetWitcherPlayer();
	if( w && ( flags & 4 ) != 0 )
		w.abilityManager.DrainToxicity( w.GetStatMax( BCS_Toxicity ) );

	s = "GB|play|" + RoundMath( thePlayer.GetStat( BCS_Vitality ) ) + "|" + RoundMath( thePlayer.GetStatMax( BCS_Vitality ) );
	s += "|" + RoundMath( thePlayer.GetStat( BCS_Stamina ) ) + "|" + RoundMath( thePlayer.GetStatMax( BCS_Stamina ) );
	s += "|" + RoundMath( thePlayer.GetStat( BCS_Toxicity ) ) + "|" + RoundMath( thePlayer.GetStatMax( BCS_Toxicity ) );
	s += "|" + thePlayer.GetMoney();

	if( w )
		s += "|" + w.GetLevel() + "|" + w.levelManager.GetPointsFree( ESkillPoint ) + "|" + w.levelManager.GetPointsTotal( EExperiencePoint );
	else
		s += "|-1|-1|-1";

	if( theGame.GetAchievementsDisabled() )
		s += "|0|";
	else
		s += "|1|";

	LogChannel( 'GB', s );
}

// can hilesi acikken alinan kayit yuklenirse olumsuzluk kalmasin
@wrapMethod( CR4Player )
function OnSpawned( spawnData : SEntitySpawnData )
{
	wrappedMethod( spawnData );
	SetImmortalityMode( AIM_None, AIC_Cheat, true );
}
