/*
 * ClangNet Discord API
 *
 * Development: POC-06C.3
 * Automatic interaction listener reinitialisation.
 */

(function () {

    var ScriptDestroyable =
        Packages.tv.phantombot.script.ScriptDestroyable;
    var DiscordAPI = Packages.tv.phantombot.discord.DiscordAPI;
    var interactionSubscription = null;
    var interactionGeneration = 0;
    var owningScript = $script;
    var JavaSystem = Packages.java.lang.System;
    var moduleInstanceId = String(
        Packages.java.util.UUID.randomUUID()
    );

    $.consoleLn(
        '[CLANGNET DEV] Owning script path: ' +
        owningScript.getPath()
    );

    $.consoleLn(
        '[CLANGNET DEV] Owning script identity: ' +
        JavaSystem.identityHashCode(owningScript)
    );

    $.consoleLn(
        '[CLANGNET DEV] Discord API module evaluated: ' +
        moduleInstanceId
    );

    function testDiscordGateway() {
        if (interactionSubscription != null &&
            !interactionSubscription.isDisposed()) {

            $.consoleLn(
                '[CLANGNET DEV] Interaction listener already active'
            );

            return;
        }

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
            registerInteractionCleanup();

        } catch (error) {
            $.consoleLn('[CLANGNET DEV] Gateway/API test FAILED: ' + error);
        }
    }



    function testDiscordInteraction(gateway) {

        $.consoleLn('[CLANGNET DEV] Entering interaction initialisation');

        var ChatInputInteractionEvent =
            Packages.discord4j.core.event.domain.interaction
                .ChatInputInteractionEvent;

        var Consumer = Packages.java.util.function.Consumer;

        disposeDiscordInteraction();

        var generation = ++interactionGeneration;

        $.consoleLn('[CLANGNET DEV] Creating listener generation: ' +
            generation);

        interactionSubscription = gateway
            .on(ChatInputInteractionEvent)
            .subscribe(new Consumer({
                accept: function (event) {
                    try {
                        var commandName = String(event.getCommandName());

                        if (commandName === 'clangping') {
                            $.consoleLn(
                                '[CLANGNET DEV] Instance ' + moduleInstanceId +
                                ' listener ' + generation +
                                ' received interaction: /' + commandName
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



    function disposeDiscordInteraction() {

        if (interactionSubscription == null) {
            $.consoleLn('[CLANGNET DEV] No existing interaction subscription');
            return;
        }

        $.consoleLn('[CLANGNET DEV] Disposing interaction subscription');

        interactionSubscription.dispose();

        $.consoleLn('[CLANGNET DEV] Subscription disposed: ' +
            interactionSubscription.isDisposed());

        interactionSubscription = null;
    }


    function registerInteractionCleanup() {

        try {
            var cleanup = new JavaAdapter(
                ScriptDestroyable,
                {
                    destroy: function (resource) {

                        $.consoleLn(
                            '[CLANGNET DEV] Native script cleanup invoked'
                        );

                        disposeDiscordInteraction();

                        $.consoleLn(
                            '[CLANGNET DEV] POC-06C cleanup completed'
                        );
                    }
                },
                interactionSubscription
            );

            $.consoleLn(
                '[CLANGNET DEV] Callback script path: ' +
                $script.getPath()
            );

            $.consoleLn(
                '[CLANGNET DEV] Callback script identity: ' +
                JavaSystem.identityHashCode($script)
            );

            $.consoleLn(
                '[CLANGNET DEV] Captured script identity: ' +
                JavaSystem.identityHashCode(owningScript)
            );

            $.consoleLn(
                '[CLANGNET DEV] Owning destroyables before: ' +
                owningScript.destroyables().size()
            );

            owningScript.destroyables().add(cleanup);

            $.consoleLn(
                '[CLANGNET DEV] Owning destroyables after: ' +
                owningScript.destroyables().size()
            );
            $.consoleLn(
                '[CLANGNET DEV] Native script cleanup registered'
            );

        } catch (error) {
            $.consoleLn(
                '[CLANGNET DEV] Cleanup registration FAILED: ' +
                String(error)
            );
        }
    }

    $.consoleLn('[CLANGNET DEV] BEFORE discordReady binding');

    $.bind('discordReady', function () {

        $.consoleLn(
            '[CLANGNET DEV] Initialisation via discordReady event'
        );

        testDiscordGateway();
    });

    $.consoleLn('[CLANGNET DEV] AFTER discordReady binding');

    $.consoleLn('[CLANGNET DEV] BEFORE readiness check');

    try {

        if ($.discordAPI != null &&
            $.discordAPI.isReady()) {

            $.consoleLn(
                '[CLANGNET DEV] Discord already ready'
            );

            $.consoleLn(
                '[CLANGNET DEV] Initialisation via module evaluation'
            );

            testDiscordGateway();

        } else {

            $.consoleLn(
                '[CLANGNET DEV] Awaiting discordReady event'
            );
        }

    } catch (error) {

        $.consoleLn(
            '[CLANGNET DEV] Readiness check FAILED: ' +
            String(error)
        );
    }

    $.consoleLn('[CLANGNET DEV] END of module evaluation');

})();