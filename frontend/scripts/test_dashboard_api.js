const fetch = require('node-fetch');

async function testAPI() {
    try {
        console.log('🔍 Testando API do Dashboard...\n');

        // Simula requisição (você precisa estar logado)
        const response = await fetch('http://localhost:3000/api/dashboard/daily-cash-flow');

        if (!response.ok) {
            console.log('❌ API retornou erro:', response.status);
            return;
        }

        const data = await response.json();

        console.log('✅ API respondeu com sucesso!\n');
        console.log('📊 DADOS RETORNADOS:');
        console.log(JSON.stringify(data, null, 2));

        console.log('\n🔎 VALIDAÇÃO:');
        console.log('cashReceived:', typeof data.cashReceived, '=', data.cashReceived);
        console.log('tpaReceived:', typeof data.tpaReceived, '=', data.tpaReceived);
        console.log('expenses:', typeof data.expenses, '=', data.expenses);
        console.log('netBalance:', typeof data.netBalance, '=', data.netBalance);
        console.log('dailyGoal:', typeof data.dailyGoal, '=', data.dailyGoal);
        console.log('recentSales:', Array.isArray(data.recentSales), 'length =', data.recentSales?.length);
        console.log('topProducts:', Array.isArray(data.topProducts), 'length =', data.topProducts?.length);
        console.log('alerts:', Array.isArray(data.alerts), 'length =', data.alerts?.length);
        console.log('previousDayStats:', data.previousDayStats);

        if (data.dailyGoal === undefined || isNaN(data.dailyGoal)) {
            console.log('\n⚠️ PROBLEMA: dailyGoal está undefined ou NaN!');
        }

    } catch (error) {
        console.error('❌ Erro ao testar API:', error.message);
    }
}

testAPI();
