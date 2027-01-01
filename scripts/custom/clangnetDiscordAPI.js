/*
 * ClangNet Discord API
 *
 * Development: POC-01
 * Java runtime and Discord gateway access.
 */

(function () {

    var DiscordAPI = Packages.tv.phantombot.discord.DiscordAPI;
    var interactionSubscription = null;

    function testDiscordGateway() {
        $.consoleLn('[CLANGNET DEV] Starting Discord gateway test');

        try {
            var gateway = DiscordAPI.getGateway();

            if (gateway == null) {
                $.consoleLn('[CLANGNET DEV] Discord gateway is not ready');
                return;
            }

            $.consoleLn('[CLANGNET DEV] Discord gateway accessible');
            $.consoleLn('[CLANGNET DEV] Gateway class: ' +
                gateway.getClass().getName());

            $.consoleLn('[CLANGNET DEV] POC-01 PASSED');

            var restClient = gateway.getRestClient();

            $.consoleLn('[CLANGNET DEV] REST client class: ' +
                restClient.getClass().getName());

            var applicationId = restClient.getApplicationId().block();

            $.consoleLn('[CLANGNET DEV] Application ID: ' +
                String(applicationId));

            $.consoleLn('[CLANGNET DEV] Application ID type: ' +
                typeof applicationId);

            $.consoleLn('[CLANGNET DEV] POC-02 PASSED');

            var applicationService = restClient.getApplicationService();

            $.consoleLn('[CLANGNET DEV] Application service class: ' +
                applicationService.getClass().getName());

            $.consoleLn('[CLANGNET DEV] Application ID Java class: ' +
                applicationId.getClass().getName());

            $.consoleLn('[CLANGNET DEV] POC-03 PASSED');

            var Snowflake = Packages.discord4j.common.util.Snowflake;
            var ApplicationCommandRequest =
                Packages.discord4j.discordjson.json.ApplicationCommandRequest;

            var guildId = Snowflake.of('180463848669708288');

            var commandRequest = ApplicationCommandRequest.builder()
                .name('clangping')
                .description('Test ClangNet slash command interface')
                .build();

            $.consoleLn('[CLANGNET DEV] Registering /clangping');

            var registeredCommand = applicationService
                .createGuildApplicationCommand(
                    applicationId,
                    guildId.asLong(),
                    commandRequest
                ).block();

            $.consoleLn('[CLANGNET DEV] Registered command: ' +
                registeredCommand.name());

            $.consoleLn('[CLANGNET DEV] Command ID: ' +
                String(registeredCommand.id()));

            $.consoleLn('[CLANGNET DEV] POC-04 PASSED');

            testDiscordInteraction(gateway);

        } catch (error) {
            $.consoleLn('[CLANGNET DEV] Gateway/API test FAILED: ' + error);
        }
    }

    function testDiscordInteraction(gateway) {

        var ChatInputInteractionEvent =
            Packages.discord4j.core.event.domain.interaction
                .ChatInputInteractionEvent;

        var Consumer = Packages.java.util.function.Consumer;

        if (interactionSubscription != null) {
            interactionSubscription.dispose();
            interactionSubscription = null;
        }

        interactionSubscription = gateway
            .on(ChatInputInteractionEvent)
            .subscribe(new Consumer({
                accept: function (event) {
                    try {
                        var commandName = String(event.getCommandName());

                        if (commandName === 'clangping') {
                            $.consoleLn(
                                '[CLANGNET DEV] Interaction received: /' +
                                commandName
                            );

                            $.consoleLn('[CLANGNET DEV] POC-05A PASSED');
                            event.reply('ClangNet online. Unfortunately for you.')
                                .subscribe();

                            $.consoleLn('[CLANGNET DEV] Interaction response submitted');
                        }
                    } catch (error) {
                        $.consoleLn(
                            '[CLANGNET DEV] Interaction handler FAILED: ' +
                            error
                        );
                    }
                }
            }));

        $.consoleLn('[CLANGNET DEV] Interaction listener subscribed');
    }

    $.bind('discordReady', function () {
        testDiscordGateway();
    });

})();